-- DAWACARE core schema
-- Apply with: supabase db push (development/staging first, never directly to production)
-- All exposed tables have RLS enabled in 20261203000300_rls.sql.

create extension if not exists pgcrypto with schema extensions;
create extension if not exists citext with schema extensions;
create extension if not exists pg_trgm with schema extensions;

set search_path = public, extensions, pg_temp;

create type public.staff_role as enum ('owner', 'admin', 'pharmacist', 'operations', 'support');
create type public.product_status as enum ('draft', 'active', 'archived');
create type public.regulatory_class as enum ('otc', 'parapharmacy', 'medical_device', 'supplement', 'prescription', 'controlled');
create type public.order_status as enum ('submitted', 'pending_review', 'confirmed', 'preparing', 'dispatched', 'delivered', 'rejected', 'cancelled', 'failed_delivery');
create type public.payment_status as enum ('unpaid', 'pending', 'paid', 'partially_refunded', 'refunded', 'failed');
create type public.payment_record_status as enum ('pending', 'confirmed', 'failed', 'refunded');
create type public.payment_method as enum ('cash_on_delivery', 'bank_transfer', 'card', 'other');
create type public.shipment_status as enum ('pending', 'dispatched', 'in_transit', 'delivered', 'failed', 'returned');
create type public.stock_movement_type as enum ('receipt', 'reservation', 'reservation_release', 'sale', 'adjustment', 'return', 'damage', 'transfer');
create type public.purchase_order_status as enum ('draft', 'ordered', 'partially_received', 'received', 'cancelled');
create type public.promotion_type as enum ('percentage', 'fixed');

create sequence public.order_number_seq start 1;
create sequence public.purchase_order_number_seq start 1;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Identity and staff
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  phone text check (phone is null or phone ~ '^[0-9+() -]{6,24}$'),
  locale text not null default 'fr' check (locale in ('fr', 'ar', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.staff_members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role public.staff_role not null default 'support',
  is_active boolean not null default true,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index staff_members_active_idx on public.staff_members (is_active) where is_active;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120),
    case
      when coalesce(new.raw_user_meta_data ->> 'phone', '') ~ '^[0-9+() -]{6,24}$'
        then left(new.raw_user_meta_data ->> 'phone', 24)
      else null
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Catalogue and inventory
-- ---------------------------------------------------------------------------

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug extensions.citext not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name_fr text not null check (char_length(name_fr) between 1 and 120),
  name_ar text not null check (char_length(name_ar) between 1 and 120),
  name_en text not null check (char_length(name_en) between 1 and 120),
  description_fr text,
  description_ar text,
  description_en text,
  sort_order integer not null default 100,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 1 and 120),
  slug extensions.citext not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku extensions.citext not null unique check (char_length(sku) between 2 and 64),
  slug extensions.citext not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name_fr text not null check (char_length(name_fr) between 1 and 180),
  name_ar text not null check (char_length(name_ar) between 1 and 180),
  name_en text not null check (char_length(name_en) between 1 and 180),
  short_description_fr text,
  short_description_ar text,
  short_description_en text,
  description_fr text,
  description_ar text,
  description_en text,
  category_id uuid not null references public.categories (id) on delete restrict,
  brand_id uuid references public.brands (id) on delete set null,
  price_dzd numeric(12, 2) not null check (price_dzd >= 0),
  cost_dzd numeric(12, 2) check (cost_dzd is null or cost_dzd >= 0),
  regulatory_class public.regulatory_class not null default 'otc',
  requires_prescription boolean not null default false,
  is_online_sellable boolean not null default false,
  low_stock_threshold integer not null default 10 check (low_stock_threshold >= 0),
  status public.product_status not null default 'draft',
  is_featured boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint prescription_flag_consistent check (
    (regulatory_class in ('prescription', 'controlled') and requires_prescription)
    or (regulatory_class not in ('prescription', 'controlled'))
  ),
  constraint restricted_products_not_online check (
    not is_online_sellable
    or regulatory_class in ('otc', 'parapharmacy', 'medical_device', 'supplement')
  ),
  constraint price_has_centimes check (price_dzd = round(price_dzd, 2))
);

create index products_category_idx on public.products (category_id);
create index products_status_idx on public.products (status) where status = 'active';
create index products_name_trgm_idx on public.products using gin ((name_fr || ' ' || name_ar || ' ' || name_en) extensions.gin_trgm_ops);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null check (url ~ '^https://'),
  alt_text text not null default '' check (char_length(alt_text) <= 200),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index product_images_product_idx on public.product_images (product_id, sort_order);

create table public.inventory (
  product_id uuid primary key references public.products (id) on delete cascade,
  physical_quantity integer not null default 0 check (physical_quantity >= 0),
  reserved_quantity integer not null default 0 check (reserved_quantity >= 0),
  available_quantity integer generated always as (physical_quantity - reserved_quantity) stored,
  updated_at timestamptz not null default now(),
  constraint reserved_not_above_physical check (reserved_quantity <= physical_quantity)
);

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 160),
  contact_name text,
  phone text,
  email text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  address text,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.batches (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete restrict,
  supplier_id uuid references public.suppliers (id) on delete set null,
  batch_number text not null check (char_length(batch_number) between 1 and 80),
  expiry_date date,
  quantity_received integer not null check (quantity_received > 0),
  quantity_remaining integer not null check (quantity_remaining >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, batch_number, expiry_date),
  constraint batch_remaining_lte_received check (quantity_remaining <= quantity_received)
);

create index batches_expiry_idx on public.batches (expiry_date) where quantity_remaining > 0;
create index batches_product_idx on public.batches (product_id, expiry_date);

create table public.purchase_orders (
  id uuid primary key default gen_random_uuid(),
  po_number text not null unique,
  supplier_id uuid not null references public.suppliers (id) on delete restrict,
  status public.purchase_order_status not null default 'draft',
  expected_at date,
  total_dzd numeric(12, 2) not null default 0 check (total_dzd >= 0),
  notes text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.purchase_order_items (
  id uuid primary key default gen_random_uuid(),
  purchase_order_id uuid not null references public.purchase_orders (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  quantity integer not null check (quantity > 0),
  received_quantity integer not null default 0 check (received_quantity >= 0),
  unit_cost_dzd numeric(12, 2) not null check (unit_cost_dzd >= 0),
  constraint received_lte_ordered check (received_quantity <= quantity)
);

create table public.stock_movements (
  id bigint generated always as identity primary key,
  product_id uuid not null references public.products (id) on delete restrict,
  batch_id uuid references public.batches (id) on delete set null,
  movement_type public.stock_movement_type not null,
  physical_delta integer not null default 0,
  reserved_delta integer not null default 0,
  reference_type text,
  reference_id uuid,
  note text check (note is null or char_length(note) <= 500),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint movement_has_effect check (physical_delta <> 0 or reserved_delta <> 0)
);

create index stock_movements_product_idx on public.stock_movements (product_id, created_at desc);
create index stock_movements_reference_idx on public.stock_movements (reference_type, reference_id);

-- Inventory row is created with each product so stock operations always have a lock target.
create or replace function public.handle_new_product()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.inventory (product_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

create trigger on_product_created
  after insert on public.products
  for each row execute function public.handle_new_product();

-- ---------------------------------------------------------------------------
-- Algerian delivery reference data
-- ---------------------------------------------------------------------------

create table public.wilayas (
  code smallint primary key check (code between 1 and 58),
  name_fr text not null,
  name_ar text not null,
  name_en text not null
);

create table public.communes (
  id bigint generated always as identity primary key,
  wilaya_code smallint not null references public.wilayas (code) on delete restrict,
  name_fr text not null,
  name_ar text not null,
  name_en text not null,
  created_at timestamptz not null default now(),
  unique (wilaya_code, name_fr)
);

create index communes_wilaya_idx on public.communes (wilaya_code);

create table public.delivery_zones (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  wilaya_code smallint not null references public.wilayas (code) on delete restrict,
  fee_dzd numeric(12, 2) not null check (fee_dzd >= 0),
  free_delivery_threshold_dzd numeric(12, 2) check (free_delivery_threshold_dzd is null or free_delivery_threshold_dzd >= 0),
  min_order_dzd numeric(12, 2) check (min_order_dzd is null or min_order_dzd >= 0),
  estimated_days_min integer check (estimated_days_min is null or estimated_days_min >= 0),
  estimated_days_max integer check (estimated_days_max is null or estimated_days_max >= 0),
  covers_all_communes boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint delivery_estimate_order check (
    estimated_days_min is null or estimated_days_max is null or estimated_days_min <= estimated_days_max
  )
);

create index delivery_zones_wilaya_idx on public.delivery_zones (wilaya_code) where is_active;

create table public.delivery_zone_communes (
  zone_id uuid not null references public.delivery_zones (id) on delete cascade,
  commune_id bigint not null references public.communes (id) on delete cascade,
  primary key (zone_id, commune_id)
);

create index delivery_zone_communes_commune_idx on public.delivery_zone_communes (commune_id);

create table public.delivery_addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles (id) on delete cascade,
  label text not null default 'Domicile' check (char_length(label) between 1 and 50),
  recipient_name text not null check (char_length(recipient_name) between 2 and 120),
  phone text not null check (phone ~ '^[0-9+() -]{6,24}$'),
  wilaya_code smallint not null references public.wilayas (code) on delete restrict,
  commune_id bigint not null references public.communes (id) on delete restrict,
  address_line text not null check (char_length(address_line) between 5 and 300),
  landmark text check (landmark is null or char_length(landmark) <= 200),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index delivery_addresses_one_default_idx
  on public.delivery_addresses (customer_id) where is_default;
create index delivery_addresses_customer_idx on public.delivery_addresses (customer_id);

create or replace function public.validate_address_commune()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_wilaya smallint;
begin
  select wilaya_code into v_wilaya from public.communes where id = new.commune_id;
  if v_wilaya is null then
    raise exception 'INVALID_COMMUNE' using errcode = 'P0001';
  end if;
  if v_wilaya <> new.wilaya_code then
    raise exception 'COMMUNE_WILAYA_MISMATCH' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger delivery_addresses_validate_commune
  before insert or update of commune_id, wilaya_code on public.delivery_addresses
  for each row execute function public.validate_address_commune();

-- ---------------------------------------------------------------------------
-- Orders, payments, fulfilment
-- ---------------------------------------------------------------------------

create or replace function public.next_order_number()
returns text
language sql
volatile
set search_path = public, pg_temp
as $$
  select 'DC-' || to_char(timezone('Africa/Algiers', now()), 'YYMMDD') || '-' ||
         lpad(nextval('public.order_number_seq')::text, 5, '0');
$$;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default public.next_order_number(),
  customer_id uuid not null references public.profiles (id) on delete restrict,
  status public.order_status not null default 'submitted',
  payment_status public.payment_status not null default 'unpaid',
  subtotal_dzd numeric(12, 2) not null default 0 check (subtotal_dzd >= 0),
  delivery_fee_dzd numeric(12, 2) not null default 0 check (delivery_fee_dzd >= 0),
  discount_dzd numeric(12, 2) not null default 0 check (discount_dzd >= 0),
  total_dzd numeric(12, 2) not null default 0 check (total_dzd >= 0),
  currency char(3) not null default 'DZD' check (currency = 'DZD'),
  promo_code text,
  delivery_recipient text not null,
  delivery_phone text not null,
  wilaya_code smallint not null references public.wilayas (code) on delete restrict,
  commune_id bigint not null references public.communes (id) on delete restrict,
  commune_name text not null,
  address_line text not null,
  landmark text,
  customer_note text check (customer_note is null or char_length(customer_note) <= 1000),
  internal_note text check (internal_note is null or char_length(internal_note) <= 2000),
  stock_fulfilled_at timestamptz,
  stock_released_at timestamptz,
  idempotency_key text check (idempotency_key is null or char_length(idempotency_key) between 8 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  confirmed_at timestamptz,
  preparing_at timestamptz,
  dispatched_at timestamptz,
  delivered_at timestamptz,
  cancelled_at timestamptz,
  rejection_reason text,
  constraint order_total_consistent check (
    total_dzd = subtotal_dzd + delivery_fee_dzd - discount_dzd
  )
);

create unique index orders_idempotency_idx
  on public.orders (customer_id, idempotency_key) where idempotency_key is not null;
create index orders_customer_idx on public.orders (customer_id, created_at desc);
create index orders_status_idx on public.orders (status, created_at desc);
create index orders_number_idx on public.orders (order_number);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  product_name text not null,
  sku text not null,
  unit_price_dzd numeric(12, 2) not null check (unit_price_dzd >= 0),
  quantity integer not null check (quantity between 1 and 50),
  line_total_dzd numeric(12, 2) generated always as (unit_price_dzd * quantity) stored,
  regulatory_class public.regulatory_class not null,
  requires_prescription boolean not null default false,
  unique (order_id, product_id)
);

create index order_items_order_idx on public.order_items (order_id);

create table public.order_status_history (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  from_status public.order_status,
  to_status public.order_status not null,
  changed_by uuid references auth.users (id) on delete set null,
  changed_by_role text not null,
  note text check (note is null or char_length(note) <= 1000),
  created_at timestamptz not null default now()
);

create index order_status_history_order_idx on public.order_status_history (order_id, created_at);

create table public.couriers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 1 and 120),
  phone text,
  tracking_url_template text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders (id) on delete cascade,
  courier_id uuid references public.couriers (id) on delete set null,
  tracking_number text,
  status public.shipment_status not null default 'pending',
  fee_dzd numeric(12, 2) check (fee_dzd is null or fee_dzd >= 0),
  dispatched_at timestamptz,
  delivered_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete restrict,
  amount_dzd numeric(12, 2) not null check (amount_dzd > 0),
  method public.payment_method not null,
  status public.payment_record_status not null default 'pending',
  reference text,
  received_at timestamptz,
  reconciled_by uuid references auth.users (id) on delete set null,
  reconciled_at timestamptz,
  note text check (note is null or char_length(note) <= 500),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index payments_order_idx on public.payments (order_id, created_at desc);

create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  code extensions.citext not null unique check (code ~ '^[A-Z0-9_-]{3,40}$'),
  description text,
  type public.promotion_type not null,
  value numeric(12, 2) not null check (value > 0),
  min_order_dzd numeric(12, 2) not null default 0 check (min_order_dzd >= 0),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  usage_limit integer check (usage_limit is null or usage_limit > 0),
  used_count integer not null default 0 check (used_count >= 0),
  is_active boolean not null default true,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint promotion_percentage_max check (type <> 'percentage' or value <= 100),
  constraint promotion_dates check (ends_at is null or ends_at > starts_at),
  constraint usage_not_above_limit check (usage_limit is null or used_count <= usage_limit)
);

create table public.settings (
  key text primary key check (key ~ '^[a-z0-9_.-]{2,80}$'),
  value jsonb not null,
  is_public boolean not null default false,
  description text,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users (id) on delete set null,
  actor_email text,
  actor_role text,
  action text not null,
  entity_type text not null,
  entity_id text,
  before_data jsonb,
  after_data jsonb,
  ip inet,
  user_agent text,
  created_at timestamptz not null default now()
);

create index audit_logs_actor_idx on public.audit_logs (actor_id, created_at desc);
create index audit_logs_entity_idx on public.audit_logs (entity_type, entity_id, created_at desc);
create index audit_logs_created_idx on public.audit_logs (created_at desc);

-- updated_at triggers
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'staff_members', 'categories', 'brands', 'products', 'inventory',
    'suppliers', 'batches', 'purchase_orders', 'delivery_zones', 'delivery_addresses',
    'orders', 'couriers', 'shipments', 'promotions', 'settings'
  ] loop
    execute format(
      'create trigger %I_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      t, t
    );
  end loop;
end;
$$;
