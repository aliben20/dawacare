-- DAWACARE row level security, explicit grants and function exposure.
-- Default is deny. Browser roles never write operational tables directly;
-- privileged writes run through audited, server-authorized RPCs or the
-- server-only service client.

alter table public.profiles enable row level security;
alter table public.staff_members enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.inventory enable row level security;
alter table public.suppliers enable row level security;
alter table public.batches enable row level security;
alter table public.purchase_orders enable row level security;
alter table public.purchase_order_items enable row level security;
alter table public.stock_movements enable row level security;
alter table public.wilayas enable row level security;
alter table public.communes enable row level security;
alter table public.delivery_zones enable row level security;
alter table public.delivery_zone_communes enable row level security;
alter table public.delivery_addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.couriers enable row level security;
alter table public.shipments enable row level security;
alter table public.payments enable row level security;
alter table public.promotions enable row level security;
alter table public.settings enable row level security;
alter table public.audit_logs enable row level security;

-- ---------------------------------------------------------------------------
-- Baseline: revoke browser access, then grant only the required reads.
-- ---------------------------------------------------------------------------

revoke all on all tables in schema public from anon, authenticated;

grant usage on schema public to anon, authenticated;

-- Reference data (real Algerian administrative divisions).
grant select on public.wilayas to anon, authenticated;
grant select on public.communes to anon, authenticated;
grant select on public.delivery_zones to authenticated;
grant select on public.delivery_zone_communes to authenticated;

-- Storefront views expose only public-safe columns; underlying tables stay closed.
grant select on public.storefront_products to anon, authenticated;
grant select on public.storefront_categories to anon, authenticated;
grant select on public.storefront_delivery_zones to anon, authenticated;
grant select on public.public_settings to anon, authenticated;

-- Customer-owned data.
grant select on public.profiles to authenticated;
grant update (full_name, phone, locale) on public.profiles to authenticated;
grant select on public.staff_members to authenticated;
grant select, insert, update, delete on public.delivery_addresses to authenticated;
grant select on public.orders to authenticated;
grant select on public.order_items to authenticated;
grant select on public.order_status_history to authenticated;

-- Staff reads (writes are server-only). RLS additionally requires AAL2.
grant select on public.categories to authenticated;
grant select on public.brands to authenticated;
grant select on public.products to authenticated;
grant select on public.product_images to authenticated;
grant select on public.inventory to authenticated;
grant select on public.suppliers to authenticated;
grant select on public.batches to authenticated;
grant select on public.purchase_orders to authenticated;
grant select on public.purchase_order_items to authenticated;
grant select on public.stock_movements to authenticated;
grant select on public.couriers to authenticated;
grant select on public.shipments to authenticated;
grant select on public.payments to authenticated;
grant select on public.promotions to authenticated;
grant select on public.settings to authenticated;
grant select on public.audit_logs to authenticated;
grant select on public.delivery_addresses to authenticated;
grant select on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Reference data policies
-- ---------------------------------------------------------------------------

create policy wilayas_read_all on public.wilayas
  for select to anon, authenticated using (true);

create policy communes_read_all on public.communes
  for select to anon, authenticated using (true);

-- Direct reads are limited to staff with delivery access; the safe storefront
-- view is what checkout uses publicly.
create policy delivery_zones_staff_read on public.delivery_zones
  for select to authenticated using (public.staff_has_permission('delivery.view'));

create policy delivery_zone_communes_staff_read on public.delivery_zone_communes
  for select to authenticated using (public.staff_has_permission('delivery.view'));

-- ---------------------------------------------------------------------------
-- Customer policies
-- ---------------------------------------------------------------------------

create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = auth.uid());

create policy profiles_select_staff on public.profiles
  for select to authenticated
  using (public.staff_has_permission('customers.view'));

create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy staff_members_select_own on public.staff_members
  for select to authenticated
  using (user_id = auth.uid());

create policy staff_members_select_managers on public.staff_members
  for select to authenticated
  using (public.staff_has_permission('staff.manage'));

create policy addresses_select_own on public.delivery_addresses
  for select to authenticated
  using (customer_id = auth.uid());

create policy addresses_select_staff on public.delivery_addresses
  for select to authenticated
  using (public.staff_has_permission('delivery.view'));

create policy addresses_insert_own on public.delivery_addresses
  for insert to authenticated
  with check (customer_id = auth.uid());

create policy addresses_update_own on public.delivery_addresses
  for update to authenticated
  using (customer_id = auth.uid())
  with check (customer_id = auth.uid());

create policy addresses_delete_own on public.delivery_addresses
  for delete to authenticated
  using (customer_id = auth.uid());

create policy orders_select_own on public.orders
  for select to authenticated
  using (customer_id = auth.uid());

create policy orders_select_staff on public.orders
  for select to authenticated
  using (public.staff_has_permission('orders.view'));

create policy order_items_select_own on public.order_items
  for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.customer_id = auth.uid()
    )
  );

create policy order_items_select_staff on public.order_items
  for select to authenticated
  using (public.staff_has_permission('orders.view'));

create policy order_history_select_own on public.order_status_history
  for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_status_history.order_id and o.customer_id = auth.uid()
    )
  );

create policy order_history_select_staff on public.order_status_history
  for select to authenticated
  using (public.staff_has_permission('orders.view'));

-- ---------------------------------------------------------------------------
-- Staff read policies
-- ---------------------------------------------------------------------------

create policy categories_staff_read on public.categories
  for select to authenticated using (public.staff_has_permission('catalogue.view'));

create policy brands_staff_read on public.brands
  for select to authenticated using (public.staff_has_permission('catalogue.view'));

create policy products_staff_read on public.products
  for select to authenticated using (public.staff_has_permission('catalogue.view'));

create policy product_images_staff_read on public.product_images
  for select to authenticated using (public.staff_has_permission('catalogue.view'));

create policy inventory_staff_read on public.inventory
  for select to authenticated using (public.staff_has_permission('inventory.view'));

create policy suppliers_staff_read on public.suppliers
  for select to authenticated using (public.staff_has_permission('procurement.view'));

create policy batches_staff_read on public.batches
  for select to authenticated using (public.staff_has_permission('inventory.view'));

create policy purchase_orders_staff_read on public.purchase_orders
  for select to authenticated using (public.staff_has_permission('procurement.view'));

create policy purchase_order_items_staff_read on public.purchase_order_items
  for select to authenticated using (public.staff_has_permission('procurement.view'));

create policy stock_movements_staff_read on public.stock_movements
  for select to authenticated using (public.staff_has_permission('inventory.view'));

create policy couriers_staff_read on public.couriers
  for select to authenticated using (public.staff_has_permission('delivery.view'));

create policy shipments_staff_read on public.shipments
  for select to authenticated using (public.staff_has_permission('delivery.view'));

create policy payments_staff_read on public.payments
  for select to authenticated using (public.staff_has_permission('payments.view'));

create policy promotions_staff_read on public.promotions
  for select to authenticated using (public.staff_has_permission('promotions.manage'));

create policy settings_staff_read on public.settings
  for select to authenticated using (public.staff_has_permission('settings.manage'));

create policy audit_logs_staff_read on public.audit_logs
  for select to authenticated using (public.staff_has_permission('audit.view'));

-- ---------------------------------------------------------------------------
-- Function execution
-- ---------------------------------------------------------------------------

revoke all on function public.is_staff() from public, anon, authenticated;
revoke all on function public.staff_role_of() from public, anon, authenticated;
revoke all on function public.staff_has_permission(text) from public, anon, authenticated;
revoke all on function public._consume_batches(uuid, integer) from public, anon, authenticated;
revoke all on function public._fulfil_order_stock(uuid) from public, anon, authenticated;
revoke all on function public._release_order_stock(uuid) from public, anon, authenticated;
revoke all on function public.next_order_number() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.handle_new_product() from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.validate_address_commune() from public, anon, authenticated;
revoke all on function public.place_order(jsonb, uuid, text, text, text) from public, anon, authenticated;
revoke all on function public.cancel_my_order(uuid, text) from public, anon, authenticated;
revoke all on function public.transition_order(uuid, public.order_status, text) from public, anon, authenticated;
revoke all on function public.adjust_stock(uuid, integer, public.stock_movement_type, uuid, text, date, uuid, text) from public, anon, authenticated;
revoke all on function public.record_payment(uuid, numeric, public.payment_method, text, text) from public, anon, authenticated;
revoke all on function public.set_order_payment_status(uuid, public.payment_status, text) from public, anon, authenticated;

grant execute on function public.is_staff() to authenticated;
grant execute on function public.staff_role_of() to authenticated;
grant execute on function public.staff_has_permission(text) to authenticated;
grant execute on function public.place_order(jsonb, uuid, text, text, text) to authenticated;
grant execute on function public.cancel_my_order(uuid, text) to authenticated;
grant execute on function public.transition_order(uuid, public.order_status, text) to authenticated;
grant execute on function public.adjust_stock(uuid, integer, public.stock_movement_type, uuid, text, date, uuid, text) to authenticated;
grant execute on function public.record_payment(uuid, numeric, public.payment_method, text, text) to authenticated;
grant execute on function public.set_order_payment_status(uuid, public.payment_status, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Public storage for catalogue images. Uploads happen only through the
-- server-side service client after staff permission checks and file validation.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = true,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists product_images_public_read on storage.objects;
create policy product_images_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'product-images');

-- No insert/update/delete policy is granted to browser roles for this bucket.
