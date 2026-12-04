-- DAWACARE domain functions and public storefront views.
-- Privileged staff mutations additionally require an AAL2 (MFA-verified) JWT.

-- ---------------------------------------------------------------------------
-- Authorization helpers
-- ---------------------------------------------------------------------------

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.staff_members
    where user_id = auth.uid() and is_active
  );
$$;

create or replace function public.staff_role_of()
returns public.staff_role
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select role from public.staff_members
  where user_id = auth.uid() and is_active
  limit 1;
$$;

create or replace function public.staff_has_permission(p_permission text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_role public.staff_role;
  v_aal text;
begin
  select role into v_role
  from public.staff_members
  where user_id = auth.uid() and is_active;

  if v_role is null then
    return false;
  end if;

  -- Privileged operations require a verified second factor.
  v_aal := coalesce(nullif(auth.jwt() ->> 'aal', ''), 'aal1');
  if v_aal <> 'aal2' then
    return false;
  end if;

  return case v_role
    when 'owner' then true
    when 'admin' then true
    when 'pharmacist' then p_permission in (
      'dashboard.view', 'orders.view', 'orders.manage', 'customers.view',
      'catalogue.view', 'catalogue.manage', 'inventory.view', 'inventory.manage',
      'procurement.view', 'procurement.manage', 'delivery.view',
      'reports.view', 'audit.view'
    )
    when 'operations' then p_permission in (
      'dashboard.view', 'orders.view', 'orders.manage', 'customers.view',
      'catalogue.view', 'inventory.view', 'inventory.manage',
      'procurement.view', 'procurement.manage', 'delivery.view', 'delivery.manage',
      'payments.view', 'payments.manage', 'promotions.manage', 'reports.view'
    )
    when 'support' then p_permission in (
      'dashboard.view', 'orders.view', 'customers.view', 'catalogue.view', 'delivery.view'
    )
    else false
  end;
end;
$$;

-- ---------------------------------------------------------------------------
-- Storefront views (owner-rights views expose only deliberately safe columns)
-- ---------------------------------------------------------------------------

create or replace view public.storefront_products
with (security_invoker = false)
as
select
  p.id,
  p.slug,
  p.name_fr,
  p.name_ar,
  p.name_en,
  p.short_description_fr,
  p.short_description_ar,
  p.short_description_en,
  p.description_fr,
  p.description_ar,
  p.description_en,
  p.price_dzd,
  p.regulatory_class,
  p.is_featured,
  p.category_id,
  c.slug as category_slug,
  c.name_fr as category_name_fr,
  c.name_ar as category_name_ar,
  c.name_en as category_name_en,
  b.name as brand_name,
  coalesce(i.available_quantity, 0) > 0 as in_stock,
  img.url as image_url,
  img.alt_text as image_alt,
  p.created_at
from public.products p
join public.categories c on c.id = p.category_id and c.is_active
left join public.brands b on b.id = p.brand_id and b.is_active
left join public.inventory i on i.product_id = p.id
left join lateral (
  select pi.url, pi.alt_text
  from public.product_images pi
  where pi.product_id = p.id
  order by pi.sort_order, pi.created_at
  limit 1
) img on true
where p.status = 'active'
  and p.is_online_sellable
  and p.regulatory_class in ('otc', 'parapharmacy', 'medical_device', 'supplement')
  and not p.requires_prescription;

create or replace view public.storefront_categories
with (security_invoker = false)
as
select
  c.id,
  c.slug,
  c.name_fr,
  c.name_ar,
  c.name_en,
  c.description_fr,
  c.description_ar,
  c.description_en,
  c.sort_order,
  count(p.id)::integer as product_count
from public.categories c
left join public.products p
  on p.category_id = c.id
 and p.status = 'active'
 and p.is_online_sellable
 and p.regulatory_class in ('otc', 'parapharmacy', 'medical_device', 'supplement')
 and not p.requires_prescription
where c.is_active
group by c.id;

create or replace view public.storefront_delivery_zones
with (security_invoker = false)
as
select
  z.id,
  z.name,
  z.wilaya_code,
  w.name_fr as wilaya_name_fr,
  w.name_ar as wilaya_name_ar,
  w.name_en as wilaya_name_en,
  z.fee_dzd,
  z.free_delivery_threshold_dzd,
  z.min_order_dzd,
  z.estimated_days_min,
  z.estimated_days_max,
  z.covers_all_communes,
  coalesce(
    array_agg(zc.commune_id) filter (where zc.commune_id is not null),
    '{}'::bigint[]
  ) as commune_ids
from public.delivery_zones z
join public.wilayas w on w.code = z.wilaya_code
left join public.delivery_zone_communes zc on zc.zone_id = z.id
where z.is_active
group by z.id, w.name_fr, w.name_ar, w.name_en;

create or replace view public.public_settings
with (security_invoker = false)
as
select key, value, updated_at
from public.settings
where is_public;

-- ---------------------------------------------------------------------------
-- Internal stock helpers (never granted to client roles)
-- ---------------------------------------------------------------------------

create or replace function public._consume_batches(p_product_id uuid, p_quantity integer)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_remaining integer := p_quantity;
  v_batch record;
begin
  for v_batch in
    select id, quantity_remaining
    from public.batches
    where product_id = p_product_id and quantity_remaining > 0
    order by expiry_date asc nulls last, created_at asc
    for update
  loop
    exit when v_remaining <= 0;
    update public.batches
    set quantity_remaining = quantity_remaining - least(quantity_remaining, v_remaining)
    where id = v_batch.id;
    v_remaining := v_remaining - least(v_batch.quantity_remaining, v_remaining);
  end loop;
end;
$$;

create or replace function public._fulfil_order_stock(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.orders%rowtype;
  v_item record;
  v_inv public.inventory%rowtype;
  v_expired integer;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND' using errcode = 'P0001';
  end if;
  if v_order.stock_fulfilled_at is not null then
    return;
  end if;

  for v_item in
    select product_id, product_name, quantity
    from public.order_items
    where order_id = p_order_id
    order by product_id
  loop
    select * into v_inv from public.inventory where product_id = v_item.product_id for update;
    if not found then
      raise exception 'INVENTORY_ROW_MISSING' using errcode = 'P0001';
    end if;
    if v_inv.reserved_quantity < v_item.quantity or v_inv.physical_quantity < v_item.quantity then
      raise exception 'STOCK_STATE_INVALID' using errcode = 'P0001';
    end if;

    select count(*) into v_expired
    from public.batches
    where product_id = v_item.product_id
      and quantity_remaining > 0
      and expiry_date is not null
      and expiry_date < current_date;

    if v_expired > 0 then
      raise exception 'EXPIRED_BATCH_PRESENT' using errcode = 'P0001';
    end if;

    update public.inventory
    set physical_quantity = physical_quantity - v_item.quantity,
        reserved_quantity = reserved_quantity - v_item.quantity
    where product_id = v_item.product_id;

    insert into public.stock_movements (
      product_id, movement_type, physical_delta, reserved_delta,
      reference_type, reference_id, note
    ) values (
      v_item.product_id, 'sale', -v_item.quantity, -v_item.quantity,
      'order', p_order_id, 'Order fulfilment: ' || v_order.order_number
    );

    perform public._consume_batches(v_item.product_id, v_item.quantity);
  end loop;

  update public.orders set stock_fulfilled_at = now() where id = p_order_id;
end;
$$;

create or replace function public._release_order_stock(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.orders%rowtype;
  v_item record;
  v_inv public.inventory%rowtype;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND' using errcode = 'P0001';
  end if;
  if v_order.stock_released_at is not null then
    return;
  end if;

  for v_item in
    select product_id, quantity from public.order_items
    where order_id = p_order_id
    order by product_id
  loop
    select * into v_inv from public.inventory where product_id = v_item.product_id for update;
    if not found then
      raise exception 'INVENTORY_ROW_MISSING' using errcode = 'P0001';
    end if;

    if v_order.stock_fulfilled_at is not null then
      -- Goods already left the pharmacy: put physical stock back exactly once.
      update public.inventory
      set physical_quantity = physical_quantity + v_item.quantity
      where product_id = v_item.product_id;

      insert into public.stock_movements (
        product_id, movement_type, physical_delta, reserved_delta,
        reference_type, reference_id, note
      ) values (
        v_item.product_id, 'return', v_item.quantity, 0,
        'order', p_order_id, 'Cancellation after fulfilment: ' || v_order.order_number
      );
    else
      if v_inv.reserved_quantity < v_item.quantity then
        raise exception 'RESERVATION_STATE_INVALID' using errcode = 'P0001';
      end if;

      update public.inventory
      set reserved_quantity = reserved_quantity - v_item.quantity
      where product_id = v_item.product_id;

      insert into public.stock_movements (
        product_id, movement_type, physical_delta, reserved_delta,
        reference_type, reference_id, note
      ) values (
        v_item.product_id, 'reservation_release', 0, -v_item.quantity,
        'order', p_order_id, 'Reservation released: ' || v_order.order_number
      );
    end if;
  end loop;

  update public.orders set stock_released_at = now() where id = p_order_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Checkout
-- ---------------------------------------------------------------------------

create or replace function public.place_order(
  p_items jsonb,
  p_address_id uuid,
  p_promo_code text default null,
  p_customer_note text default null,
  p_idempotency_key text default null
)
returns table (order_id uuid, order_number text)
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_existing public.orders%rowtype;
  v_address public.delivery_addresses%rowtype;
  v_commune public.communes%rowtype;
  v_zone public.delivery_zones%rowtype;
  v_order public.orders%rowtype;
  v_item record;
  v_product public.products%rowtype;
  v_inv public.inventory%rowtype;
  v_subtotal numeric(12, 2) := 0;
  v_fee numeric(12, 2) := 0;
  v_discount numeric(12, 2) := 0;
  v_total numeric(12, 2) := 0;
  v_promo public.promotions%rowtype;
  v_promo_found boolean := false;
  v_note text;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED' using errcode = 'P0001';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 50 then
    raise exception 'INVALID_CART' using errcode = 'P0001';
  end if;

  v_note := nullif(btrim(coalesce(p_customer_note, '')), '');
  if v_note is not null and char_length(v_note) > 1000 then
    raise exception 'NOTE_TOO_LONG' using errcode = 'P0001';
  end if;

  if p_idempotency_key is not null then
    if char_length(p_idempotency_key) not between 8 and 100 then
      raise exception 'INVALID_IDEMPOTENCY_KEY' using errcode = 'P0001';
    end if;
    perform pg_advisory_xact_lock(
      hashtextextended(v_uid::text || ':' || p_idempotency_key, 0)
    );
    select * into v_existing
    from public.orders
    where customer_id = v_uid and idempotency_key = p_idempotency_key;
    if found then
      order_id := v_existing.id;
      order_number := v_existing.order_number;
      return next;
      return;
    end if;
  end if;

  if (
    select count(*) from public.orders
    where customer_id = v_uid and created_at > now() - interval '2 minutes'
  ) >= 5 then
    raise exception 'RATE_LIMITED' using errcode = 'P0001';
  end if;

  select * into v_address
  from public.delivery_addresses
  where id = p_address_id and customer_id = v_uid;
  if not found then
    raise exception 'ADDRESS_NOT_FOUND' using errcode = 'P0001';
  end if;

  select * into v_commune from public.communes where id = v_address.commune_id;
  if not found or v_commune.wilaya_code <> v_address.wilaya_code then
    raise exception 'INVALID_COMMUNE' using errcode = 'P0001';
  end if;

  select * into v_zone
  from public.delivery_zones z
  where z.is_active
    and z.wilaya_code = v_commune.wilaya_code
    and (
      z.covers_all_communes
      or exists (
        select 1 from public.delivery_zone_communes zc
        where zc.zone_id = z.id and zc.commune_id = v_commune.id
      )
    )
  order by z.fee_dzd asc
  limit 1;

  if not found then
    raise exception 'DELIVERY_UNAVAILABLE' using errcode = 'P0001';
  end if;

  -- Prices and availability are read from the database, never trusted from the client.
  for v_item in
    select
      (elem ->> 'product_id')::uuid as product_id,
      sum(coalesce((elem ->> 'quantity')::integer, 0))::integer as quantity
    from jsonb_array_elements(p_items) elem
    group by 1
    order by 1
  loop
    if v_item.product_id is null or v_item.quantity is null
       or v_item.quantity < 1 or v_item.quantity > 50 then
      raise exception 'INVALID_ITEM' using errcode = 'P0001';
    end if;

    select * into v_inv
    from public.inventory
    where product_id = v_item.product_id
    for update;
    if not found then
      raise exception 'OUT_OF_STOCK' using errcode = 'P0001';
    end if;

    select * into v_product
    from public.products
    where id = v_item.product_id
    for share;
    if not found then
      raise exception 'PRODUCT_UNAVAILABLE' using errcode = 'P0001';
    end if;

    if v_product.status <> 'active'
       or not v_product.is_online_sellable
       or v_product.regulatory_class in ('prescription', 'controlled')
       or v_product.requires_prescription then
      raise exception 'PRODUCT_NOT_SELLABLE_ONLINE' using errcode = 'P0001';
    end if;

    if v_inv.available_quantity < v_item.quantity then
      raise exception 'INSUFFICIENT_STOCK:%', v_product.sku using errcode = 'P0001';
    end if;

    v_subtotal := v_subtotal + (v_product.price_dzd * v_item.quantity);
  end loop;

  if v_subtotal <= 0 then
    raise exception 'INVALID_TOTAL' using errcode = 'P0001';
  end if;

  select * into v_promo
  from public.promotions
  where code = btrim(coalesce(p_promo_code, ''))
  limit 1;
  v_promo_found := found;

  if p_promo_code is not null and btrim(p_promo_code) <> '' then
    if not v_promo_found
       or not v_promo.is_active
       or now() < v_promo.starts_at
       or (v_promo.ends_at is not null and now() >= v_promo.ends_at)
       or (v_promo.usage_limit is not null and v_promo.used_count >= v_promo.usage_limit) then
      raise exception 'PROMO_INVALID' using errcode = 'P0001';
    end if;
    if v_subtotal < v_promo.min_order_dzd then
      raise exception 'PROMO_MIN_ORDER' using errcode = 'P0001';
    end if;
    if v_promo.type = 'percentage' then
      v_discount := round(v_subtotal * v_promo.value / 100, 2);
    else
      v_discount := least(v_promo.value, v_subtotal);
    end if;
    v_discount := least(v_discount, v_subtotal);
  end if;

  if v_zone.min_order_dzd is not null and v_subtotal < v_zone.min_order_dzd then
    raise exception 'DELIVERY_MIN_ORDER' using errcode = 'P0001';
  end if;

  v_fee := v_zone.fee_dzd;
  if v_zone.free_delivery_threshold_dzd is not null
     and v_subtotal >= v_zone.free_delivery_threshold_dzd then
    v_fee := 0;
  end if;
  v_total := v_subtotal + v_fee - v_discount;

  insert into public.orders (
    customer_id, status, payment_status,
    subtotal_dzd, delivery_fee_dzd, discount_dzd, total_dzd,
    promo_code,
    delivery_recipient, delivery_phone, wilaya_code, commune_id, commune_name,
    address_line, landmark, customer_note, idempotency_key
  ) values (
    v_uid, 'submitted', 'unpaid',
    v_subtotal, v_fee, v_discount, v_total,
    case when v_promo_found then v_promo.code::text else null end,
    v_address.recipient_name, v_address.phone, v_address.wilaya_code,
    v_address.commune_id, v_commune.name_fr, v_address.address_line,
    v_address.landmark, v_note, p_idempotency_key
  )
  returning * into v_order;

  for v_item in
    select
      (elem ->> 'product_id')::uuid as product_id,
      sum(coalesce((elem ->> 'quantity')::integer, 0))::integer as quantity
    from jsonb_array_elements(p_items) elem
    group by 1
    order by 1
  loop
    select * into v_product from public.products where id = v_item.product_id;

    insert into public.order_items (
      order_id, product_id, product_name, sku, unit_price_dzd, quantity,
      regulatory_class, requires_prescription
    ) values (
      v_order.id, v_product.id, v_product.name_fr, v_product.sku::text,
      v_product.price_dzd, v_item.quantity,
      v_product.regulatory_class, v_product.requires_prescription
    );

    update public.inventory
    set reserved_quantity = reserved_quantity + v_item.quantity
    where product_id = v_item.product_id;

    insert into public.stock_movements (
      product_id, movement_type, reserved_delta,
      reference_type, reference_id, note
    ) values (
      v_item.product_id, 'reservation', v_item.quantity,
      'order', v_order.id, 'Order placement: ' || v_order.order_number
    );
  end loop;

  if v_promo_found then
    update public.promotions
    set used_count = used_count + 1
    where id = v_promo.id;
  end if;

  insert into public.order_status_history (
    order_id, from_status, to_status, changed_by, changed_by_role, note
  ) values (
    v_order.id, null, 'submitted', v_uid, 'customer', 'Order submitted online'
  );

  insert into public.audit_logs (
    actor_id, actor_role, action, entity_type, entity_id, after_data
  ) values (
    v_uid, 'customer', 'order.submitted', 'order', v_order.id::text,
    jsonb_build_object('order_number', v_order.order_number, 'total_dzd', v_total)
  );

  order_id := v_order.id;
  order_number := v_order.order_number;
  return next;
end;
$$;

create or replace function public.cancel_my_order(
  p_order_id uuid,
  p_reason text default null
)
returns public.orders
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_order public.orders%rowtype;
  v_reason text;
  v_old_status public.order_status;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED' using errcode = 'P0001';
  end if;

  select * into v_order
  from public.orders
  where id = p_order_id and customer_id = v_uid
  for update;

  if not found then
    raise exception 'ORDER_NOT_FOUND' using errcode = 'P0001';
  end if;

  if v_order.status not in ('submitted', 'pending_review', 'confirmed') then
    raise exception 'ORDER_CANNOT_BE_CANCELLED' using errcode = 'P0001';
  end if;

  if v_order.payment_status = 'paid' then
    raise exception 'PAID_ORDER_REQUIRES_SUPPORT' using errcode = 'P0001';
  end if;

  v_old_status := v_order.status;
  v_reason := nullif(btrim(coalesce(p_reason, '')), '');
  if v_reason is not null and char_length(v_reason) > 500 then
    raise exception 'REASON_TOO_LONG' using errcode = 'P0001';
  end if;

  perform public._release_order_stock(v_order.id);

  update public.orders
  set status = 'cancelled',
      cancelled_at = now(),
      internal_note = coalesce(v_reason, internal_note)
  where id = v_order.id
  returning * into v_order;

  insert into public.order_status_history (
    order_id, from_status, to_status, changed_by, changed_by_role, note
  ) values (
    v_order.id, v_old_status, 'cancelled', v_uid, 'customer',
    coalesce(v_reason, 'Cancelled by customer')
  );

  insert into public.audit_logs (
    actor_id, actor_role, action, entity_type, entity_id, before_data, after_data
  ) values (
    v_uid, 'customer', 'order.cancelled', 'order', v_order.id::text,
    jsonb_build_object('status', v_old_status),
    jsonb_build_object('status', 'cancelled', 'reason', v_reason)
  );

  return v_order;
end;
$$;

-- ---------------------------------------------------------------------------
-- Staff order workflow
-- ---------------------------------------------------------------------------

create or replace function public.transition_order(
  p_order_id uuid,
  p_new_status public.order_status,
  p_note text default null
)
returns public.orders
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_order public.orders%rowtype;
  v_role public.staff_role;
  v_old_status public.order_status;
  v_note text;
  v_allowed boolean := false;
begin
  if not public.staff_has_permission('orders.manage') then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;

  select role into v_role from public.staff_members
  where user_id = auth.uid() and is_active;

  v_note := nullif(btrim(coalesce(p_note, '')), '');
  if v_note is not null and char_length(v_note) > 1000 then
    raise exception 'NOTE_TOO_LONG' using errcode = 'P0001';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND' using errcode = 'P0001';
  end if;

  v_old_status := v_order.status;

  v_allowed := case v_old_status
    when 'submitted' then p_new_status in ('pending_review', 'cancelled')
    when 'pending_review' then p_new_status in ('confirmed', 'rejected', 'cancelled')
    when 'confirmed' then p_new_status in ('preparing', 'cancelled')
    when 'preparing' then p_new_status in ('dispatched', 'cancelled')
    when 'dispatched' then p_new_status in ('delivered', 'failed_delivery')
    when 'failed_delivery' then p_new_status = 'cancelled'
    else false
  end;

  if not v_allowed then
    raise exception 'INVALID_ORDER_TRANSITION' using errcode = 'P0001';
  end if;

  if p_new_status = 'preparing' then
    perform public._fulfil_order_stock(v_order.id);
  end if;

  if p_new_status in ('cancelled', 'rejected') then
    perform public._release_order_stock(v_order.id);
  end if;

  update public.orders
  set status = p_new_status,
      confirmed_at = case when p_new_status = 'confirmed' then coalesce(confirmed_at, now()) else confirmed_at end,
      preparing_at = case when p_new_status = 'preparing' then coalesce(preparing_at, now()) else preparing_at end,
      dispatched_at = case when p_new_status = 'dispatched' then coalesce(dispatched_at, now()) else dispatched_at end,
      delivered_at = case when p_new_status = 'delivered' then coalesce(delivered_at, now()) else delivered_at end,
      cancelled_at = case when p_new_status in ('cancelled', 'rejected') then coalesce(cancelled_at, now()) else cancelled_at end,
      rejection_reason = case when p_new_status = 'rejected' then v_note else rejection_reason end
  where id = v_order.id
  returning * into v_order;

  insert into public.order_status_history (
    order_id, from_status, to_status, changed_by, changed_by_role, note
  ) values (
    v_order.id, v_old_status, p_new_status, auth.uid(), v_role::text, v_note
  );

  insert into public.audit_logs (
    actor_id, actor_email, actor_role, action, entity_type, entity_id,
    before_data, after_data
  ) values (
    auth.uid(),
    (select u.email::text from auth.users u where u.id = auth.uid()),
    v_role::text,
    'order.status_changed',
    'order',
    v_order.id::text,
    jsonb_build_object('status', v_old_status),
    jsonb_build_object('status', p_new_status, 'note', v_note)
  );

  return v_order;
end;
$$;

-- ---------------------------------------------------------------------------
-- Staff stock adjustment
-- ---------------------------------------------------------------------------

create or replace function public.adjust_stock(
  p_product_id uuid,
  p_quantity_delta integer,
  p_movement_type public.stock_movement_type,
  p_batch_id uuid default null,
  p_batch_number text default null,
  p_expiry_date date default null,
  p_supplier_id uuid default null,
  p_note text default null
)
returns table (physical_quantity integer, reserved_quantity integer, available_quantity integer)
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_inv public.inventory%rowtype;
  v_before_physical integer;
  v_before_reserved integer;
  v_role public.staff_role;
  v_batch_id uuid := p_batch_id;
  v_note text;
  v_product_sku text;
begin
  if not public.staff_has_permission('inventory.manage') then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;
  if p_quantity_delta = 0 then
    raise exception 'ZERO_QUANTITY' using errcode = 'P0001';
  end if;
  if p_movement_type in ('receipt', 'return') and p_quantity_delta < 0 then
    raise exception 'INVALID_MOVEMENT' using errcode = 'P0001';
  end if;
  if p_movement_type in ('damage', 'sale') and p_quantity_delta > 0 then
    raise exception 'INVALID_MOVEMENT' using errcode = 'P0001';
  end if;

  v_note := nullif(btrim(coalesce(p_note, '')), '');
  if v_note is not null and char_length(v_note) > 500 then
    raise exception 'NOTE_TOO_LONG' using errcode = 'P0001';
  end if;

  select sku::text into v_product_sku from public.products where id = p_product_id;
  if v_product_sku is null then
    raise exception 'PRODUCT_NOT_FOUND' using errcode = 'P0001';
  end if;

  select * into v_inv from public.inventory where product_id = p_product_id for update;
  if not found then
    raise exception 'INVENTORY_ROW_MISSING' using errcode = 'P0001';
  end if;

  v_before_physical := v_inv.physical_quantity;
  v_before_reserved := v_inv.reserved_quantity;

  if v_inv.physical_quantity + p_quantity_delta < v_inv.reserved_quantity then
    raise exception 'STOCK_BELOW_RESERVED' using errcode = 'P0001';
  end if;

  update public.inventory
  set physical_quantity = physical_quantity + p_quantity_delta
  where product_id = p_product_id
  returning * into v_inv;

  if p_quantity_delta > 0 and p_movement_type = 'receipt' and p_batch_number is not null then
    insert into public.batches (
      product_id, supplier_id, batch_number, expiry_date,
      quantity_received, quantity_remaining
    ) values (
      p_product_id, p_supplier_id, btrim(p_batch_number), p_expiry_date,
      p_quantity_delta, p_quantity_delta
    )
    on conflict (product_id, batch_number, expiry_date)
    do update set
      quantity_received = public.batches.quantity_received + excluded.quantity_received,
      quantity_remaining = public.batches.quantity_remaining + excluded.quantity_received,
      supplier_id = coalesce(excluded.supplier_id, public.batches.supplier_id)
    returning id into v_batch_id;
  elsif p_quantity_delta < 0 and v_batch_id is not null then
    update public.batches
    set quantity_remaining = greatest(0, quantity_remaining + p_quantity_delta)
    where id = v_batch_id;
  end if;

  insert into public.stock_movements (
    product_id, batch_id, movement_type, physical_delta, reserved_delta,
    reference_type, note, created_by
  ) values (
    p_product_id, v_batch_id, p_movement_type, p_quantity_delta, 0,
    'manual', v_note, auth.uid()
  );

  select role into v_role from public.staff_members
  where user_id = auth.uid() and is_active;

  insert into public.audit_logs (
    actor_id, actor_email, actor_role, action, entity_type, entity_id,
    before_data, after_data
  ) values (
    auth.uid(),
    (select u.email::text from auth.users u where u.id = auth.uid()),
    v_role::text,
    'inventory.adjusted',
    'product',
    p_product_id::text,
    jsonb_build_object('physical', v_before_physical, 'reserved', v_before_reserved),
    jsonb_build_object(
      'physical', v_inv.physical_quantity,
      'reserved', v_inv.reserved_quantity,
      'delta', p_quantity_delta,
      'movement_type', p_movement_type,
      'note', v_note
    )
  );

  physical_quantity := v_inv.physical_quantity;
  reserved_quantity := v_inv.reserved_quantity;
  available_quantity := v_inv.available_quantity;
  return next;
end;
$$;

-- ---------------------------------------------------------------------------
-- Payments (separate from fulfilment status by design)
-- ---------------------------------------------------------------------------

create or replace function public.record_payment(
  p_order_id uuid,
  p_amount_dzd numeric,
  p_method public.payment_method,
  p_reference text default null,
  p_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_order public.orders%rowtype;
  v_payment_id uuid;
  v_net numeric(12, 2);
  v_role public.staff_role;
begin
  if not public.staff_has_permission('payments.manage') then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;
  if p_amount_dzd is null or p_amount_dzd <= 0 then
    raise exception 'INVALID_AMOUNT' using errcode = 'P0001';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND' using errcode = 'P0001';
  end if;

  insert into public.payments (
    order_id, amount_dzd, method, status, reference, received_at,
    reconciled_by, reconciled_at, note, created_by
  ) values (
    p_order_id, p_amount_dzd, p_method, 'confirmed', nullif(btrim(coalesce(p_reference, '')), ''),
    now(), auth.uid(), now(), nullif(btrim(coalesce(p_note, '')), ''), auth.uid()
  ) returning id into v_payment_id;

  select coalesce(sum(
    case status
      when 'confirmed' then amount_dzd
      when 'refunded' then -amount_dzd
      else 0
    end
  ), 0) into v_net
  from public.payments where order_id = p_order_id;

  update public.orders
  set payment_status = case
    when v_net >= total_dzd then 'paid'
    when v_net > 0 then 'pending'
    else 'unpaid'
  end
  where id = p_order_id;

  select role into v_role from public.staff_members
  where user_id = auth.uid() and is_active;

  insert into public.audit_logs (
    actor_id, actor_email, actor_role, action, entity_type, entity_id, after_data
  ) values (
    auth.uid(),
    (select u.email::text from auth.users u where u.id = auth.uid()),
    v_role::text,
    'payment.recorded',
    'order',
    p_order_id::text,
    jsonb_build_object('payment_id', v_payment_id, 'amount_dzd', p_amount_dzd, 'method', p_method)
  );

  return v_payment_id;
end;
$$;

create or replace function public.set_order_payment_status(
  p_order_id uuid,
  p_status public.payment_status,
  p_note text default null
)
returns public.orders
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_order public.orders%rowtype;
  v_role public.staff_role;
  v_before public.payment_status;
begin
  if not public.staff_has_permission('payments.manage') then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND' using errcode = 'P0001';
  end if;
  v_before := v_order.payment_status;

  update public.orders set payment_status = p_status where id = p_order_id
  returning * into v_order;

  select role into v_role from public.staff_members
  where user_id = auth.uid() and is_active;

  insert into public.audit_logs (
    actor_id, actor_email, actor_role, action, entity_type, entity_id,
    before_data, after_data
  ) values (
    auth.uid(),
    (select u.email::text from auth.users u where u.id = auth.uid()),
    v_role::text,
    'order.payment_status_changed',
    'order',
    p_order_id::text,
    jsonb_build_object('payment_status', v_before),
    jsonb_build_object('payment_status', p_status, 'note', nullif(btrim(coalesce(p_note, '')), ''))
  );

  return v_order;
end;
$$;
