-- Parameterised storefront search. Keeping search in SQL avoids hand-building
-- PostgREST filter strings from customer input.

create or replace function public.search_storefront_products(
  p_search text default null,
  p_category_slug text default null,
  p_featured boolean default null,
  p_limit integer default 12,
  p_offset integer default 0
)
returns table (
  id uuid,
  slug text,
  name_fr text,
  name_ar text,
  name_en text,
  short_description_fr text,
  short_description_ar text,
  short_description_en text,
  description_fr text,
  description_ar text,
  description_en text,
  price_dzd numeric,
  regulatory_class public.regulatory_class,
  is_featured boolean,
  category_id uuid,
  category_slug text,
  category_name_fr text,
  category_name_ar text,
  category_name_en text,
  brand_name text,
  in_stock boolean,
  image_url text,
  image_alt text,
  created_at timestamptz,
  total_count bigint
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    sp.id,
    sp.slug::text,
    sp.name_fr,
    sp.name_ar,
    sp.name_en,
    sp.short_description_fr,
    sp.short_description_ar,
    sp.short_description_en,
    sp.description_fr,
    sp.description_ar,
    sp.description_en,
    sp.price_dzd,
    sp.regulatory_class,
    sp.is_featured,
    sp.category_id,
    sp.category_slug::text,
    sp.category_name_fr,
    sp.category_name_ar,
    sp.category_name_en,
    sp.brand_name,
    sp.in_stock,
    sp.image_url,
    sp.image_alt,
    sp.created_at,
    count(*) over() as total_count
  from public.storefront_products sp
  where (
      nullif(btrim(coalesce(p_search, '')), '') is null
      or sp.name_fr ilike '%' || btrim(p_search) || '%'
      or sp.name_ar ilike '%' || btrim(p_search) || '%'
      or sp.name_en ilike '%' || btrim(p_search) || '%'
      or coalesce(sp.brand_name, '') ilike '%' || btrim(p_search) || '%'
    )
    and (
      nullif(btrim(coalesce(p_category_slug, '')), '') is null
      or sp.category_slug = btrim(p_category_slug)
    )
    and (p_featured is null or sp.is_featured = p_featured)
  order by sp.is_featured desc, sp.created_at desc, sp.name_fr asc
  limit least(greatest(coalesce(p_limit, 12), 1), 48)
  offset greatest(coalesce(p_offset, 0), 0);
$$;

revoke all on function public.search_storefront_products(text, text, boolean, integer, integer)
  from public, anon, authenticated;
grant execute on function public.search_storefront_products(text, text, boolean, integer, integer)
  to anon, authenticated;
