import "server-only";

import { cache } from "react";

import {
  DEMO_CATEGORIES,
  DEMO_SETTINGS,
  DEMO_WILAYAS,
  demoDeliveryZones,
  demoProductBySlug,
  demoRelatedProducts,
  demoSearchProducts
} from "@/lib/demo/catalog";
import { DEMO_COMMUNES } from "@/lib/demo/communes";
import { isSupabaseConfigured } from "@/lib/env";
import { isNewArrival } from "@/lib/storefront/new-arrivals";
import { isMissingSchemaError } from "@/lib/supabase/errors";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  Commune,
  DeliveryAddress,
  DeliveryZone,
  Order,
  OrderItem,
  OrderStatusHistory,
  StorefrontCategory,
  StorefrontProduct,
  Wilaya
} from "@/lib/types";

export type QueryState<T> =
  | { status: "ok"; data: T }
  | { status: "unconfigured" }
  | { status: "error"; message: string };

export interface PublicSettings {
  storeName: string;
  whatsapp: string;
  supportEmail: string;
  supportPhone: string;
  announcements: Record<"fr" | "ar" | "en", string>;
}

function valueAsString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

export const getPublicSettings = cache(async (): Promise<{
  settings: PublicSettings;
  status: "ok" | "unconfigured" | "database";
}> => {
  const defaults: PublicSettings = {
    storeName: "DAWACARE",
    whatsapp: "",
    supportEmail: "",
    supportPhone: "",
    announcements: { fr: "", ar: "", en: "" }
  };

  if (!isSupabaseConfigured) {
    // Preview mode: the demo settings power the announcement bar and WhatsApp
    // flows until the pharmacy configures real values in /admin/settings.
    return { settings: { ...defaults, ...DEMO_SETTINGS }, status: "unconfigured" };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("public_settings")
      .select("key, value");

    if (error) {
      return {
        settings: defaults,
        status: isMissingSchemaError(error.message) ? "database" : "ok"
      };
    }

    const map = new Map<string, unknown>();
    (data ?? []).forEach((row) => map.set(String(row.key), row.value));

    return {
      settings: {
        storeName: valueAsString(map.get("store_name"), "DAWACARE"),
        whatsapp: valueAsString(map.get("pharmacy_whatsapp")),
        supportEmail: valueAsString(map.get("support_email")),
        supportPhone: valueAsString(map.get("support_phone")),
        announcements: {
          fr: valueAsString(map.get("announcement_fr")),
          ar: valueAsString(map.get("announcement_ar")),
          en: valueAsString(map.get("announcement_en"))
        }
      },
      status: "ok"
    };
  } catch {
    return { settings: defaults, status: "database" };
  }
});

async function loadStorefrontCategories(): Promise<QueryState<StorefrontCategory[]>> {
  if (!isSupabaseConfigured) return { status: "ok", data: DEMO_CATEGORIES };
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("storefront_categories")
      .select(
        "id, slug, name_fr, name_ar, name_en, description_fr, description_ar, description_en, sort_order, product_count, image_url"
      )
      .order("sort_order")
      .order("name_fr");

    if (error) {
      return isMissingSchemaError(error.message)
        ? { status: "error", message: "DATABASE_NOT_READY" }
        : { status: "error", message: error.message };
    }

    return {
      status: "ok",
      data: (data ?? []).map((row) => ({
        ...row,
        slug: String(row.slug),
        product_count: Number(row.product_count)
      })) as StorefrontCategory[]
    };
  } catch {
    return { status: "error", message: "DATABASE_NOT_READY" };
  }
}

export const getStorefrontCategories = cache(loadStorefrontCategories);

export async function searchStorefrontProducts(options: {
  search?: string;
  categorySlug?: string;
  featured?: boolean;
  inStock?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: "featured" | "newest" | "price_asc" | "price_desc";
  limit?: number;
  offset?: number;
}): Promise<QueryState<{ products: StorefrontProduct[]; total: number }>> {
  if (!isSupabaseConfigured) {
    return { status: "ok", data: demoSearchProducts(options) };
  }
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("search_storefront_products", {
      p_search: options.search?.trim() || null,
      p_category_slug: options.categorySlug || null,
      p_featured: options.featured ?? null,
      p_in_stock: options.inStock ?? null,
      p_min_price: options.minPrice ?? null,
      p_max_price: options.maxPrice ?? null,
      p_sort: options.sort ?? "featured",
      p_limit: Math.min(Math.max(options.limit ?? 12, 1), 48),
      p_offset: Math.max(options.offset ?? 0, 0)
    });

    if (error) {
      return isMissingSchemaError(error.message)
        ? { status: "error", message: "DATABASE_NOT_READY" }
        : { status: "error", message: error.message };
    }

    const rows = (data ?? []) as Array<StorefrontProduct & { total_count: number | string }>;
    const products = rows.map((row) => ({
      ...row,
      slug: String(row.slug),
      category_slug: String(row.category_slug),
      price_dzd: Number(row.price_dzd),
      is_new: isNewArrival(row.created_at),
      total_count: undefined
    })) as StorefrontProduct[];

    return {
      status: "ok",
      data: {
        products,
        total: rows.length > 0 ? Number(rows[0].total_count) : 0
      }
    };
  } catch {
    return { status: "error", message: "DATABASE_NOT_READY" };
  }
}

export async function getStorefrontProduct(slug: string): Promise<QueryState<StorefrontProduct>> {
  if (!isSupabaseConfigured) {
    const demo = demoProductBySlug(slug);
    return demo
      ? { status: "ok", data: demo }
      : { status: "ok", data: null as unknown as StorefrontProduct };
  }
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("storefront_products")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error) {
      return isMissingSchemaError(error.message)
        ? { status: "error", message: "DATABASE_NOT_READY" }
        : { status: "error", message: error.message };
    }
    if (!data) return { status: "ok", data: null as unknown as StorefrontProduct };

    return {
      status: "ok",
      data: {
        ...data,
        slug: String(data.slug),
        category_slug: String(data.category_slug),
        price_dzd: Number(data.price_dzd),
        is_new: isNewArrival(data.created_at)
      } as StorefrontProduct
    };
  } catch {
    return { status: "error", message: "DATABASE_NOT_READY" };
  }
}

export async function getRelatedProducts(
  categorySlug: string,
  excludeId: string
): Promise<StorefrontProduct[]> {
  if (!isSupabaseConfigured) return demoRelatedProducts(categorySlug, excludeId);
  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from("storefront_products")
      .select("*")
      .eq("category_slug", categorySlug)
      .neq("id", excludeId)
      .limit(4);

    return (data ?? []).map((row) => ({
      ...row,
      slug: String(row.slug),
      category_slug: String(row.category_slug),
      price_dzd: Number(row.price_dzd),
      is_new: isNewArrival(row.created_at)
    })) as StorefrontProduct[];
  } catch {
    return [];
  }
}

export interface CheckoutReferenceData {
  wilayas: Wilaya[];
  communes: Commune[];
  zones: DeliveryZone[];
}

async function loadWilayas(): Promise<QueryState<Wilaya[]>> {
  if (!isSupabaseConfigured) return { status: "ok", data: DEMO_WILAYAS };
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("wilayas")
      .select("code, name_fr, name_ar, name_en")
      .order("code");

    if (error) {
      return isMissingSchemaError(error.message)
        ? { status: "error", message: "DATABASE_NOT_READY" }
        : { status: "error", message: error.message };
    }

    return { status: "ok", data: (data ?? []) as Wilaya[] };
  } catch {
    return { status: "error", message: "DATABASE_NOT_READY" };
  }
}

export const getWilayas = cache(loadWilayas);

export async function getWilayasAndCommunes(): Promise<
  QueryState<{ wilayas: Wilaya[]; communes: Commune[] }>
> {
  if (!isSupabaseConfigured) {
    return { status: "ok", data: { wilayas: DEMO_WILAYAS, communes: DEMO_COMMUNES } };
  }
  try {
    const supabase = await createSupabaseServerClient();
    const [wilayasResult, communesResult] = await Promise.all([
      supabase.from("wilayas").select("code, name_fr, name_ar, name_en").order("code"),
      supabase
        .from("communes")
        .select("id, wilaya_code, name_fr, name_ar, name_en")
        .order("name_fr")
        .limit(3000)
    ]);

    const error = wilayasResult.error || communesResult.error;
    if (error) {
      return isMissingSchemaError(error.message)
        ? { status: "error", message: "DATABASE_NOT_READY" }
        : { status: "error", message: error.message };
    }

    return {
      status: "ok",
      data: {
        wilayas: (wilayasResult.data ?? []) as Wilaya[],
        communes: (communesResult.data ?? []) as Commune[]
      }
    };
  } catch {
    return { status: "error", message: "DATABASE_NOT_READY" };
  }
}

async function loadDeliveryZones(): Promise<QueryState<DeliveryZone[]>> {
  if (!isSupabaseConfigured) return { status: "ok", data: demoDeliveryZones() };
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("storefront_delivery_zones")
      .select("*")
      .order("wilaya_code");

    if (error) {
      return isMissingSchemaError(error.message)
        ? { status: "error", message: "DATABASE_NOT_READY" }
        : { status: "error", message: error.message };
    }

    return {
      status: "ok",
      data: (data ?? []).map((zone) => ({
        ...zone,
        fee_dzd: Number(zone.fee_dzd),
        free_delivery_threshold_dzd:
          zone.free_delivery_threshold_dzd === null
            ? null
            : Number(zone.free_delivery_threshold_dzd),
        min_order_dzd: zone.min_order_dzd === null ? null : Number(zone.min_order_dzd),
        commune_ids: (zone.commune_ids ?? []).map((id: number | string) => Number(id))
      })) as DeliveryZone[]
    };
  } catch {
    return { status: "error", message: "DATABASE_NOT_READY" };
  }
}

export const getDeliveryZones = cache(loadDeliveryZones);

export async function getCheckoutReferenceData(): Promise<QueryState<CheckoutReferenceData>> {
  if (!isSupabaseConfigured) {
    return {
      status: "ok",
      data: {
        wilayas: DEMO_WILAYAS,
        communes: DEMO_COMMUNES,
        zones: demoDeliveryZones()
      }
    };
  }
  try {
    const supabase = await createSupabaseServerClient();
    const [wilayasResult, communesResult, zonesResult] = await Promise.all([
      supabase.from("wilayas").select("code, name_fr, name_ar, name_en").order("code"),
      supabase
        .from("communes")
        .select("id, wilaya_code, name_fr, name_ar, name_en")
        .order("name_fr")
        .limit(3000),
      supabase.from("storefront_delivery_zones").select("*")
    ]);

    const error = wilayasResult.error || communesResult.error || zonesResult.error;
    if (error) {
      return isMissingSchemaError(error.message)
        ? { status: "error", message: "DATABASE_NOT_READY" }
        : { status: "error", message: error.message };
    }

    return {
      status: "ok",
      data: {
        wilayas: (wilayasResult.data ?? []) as Wilaya[],
        communes: (communesResult.data ?? []) as Commune[],
        zones: (zonesResult.data ?? []).map((zone) => ({
          ...zone,
          fee_dzd: Number(zone.fee_dzd),
          free_delivery_threshold_dzd:
            zone.free_delivery_threshold_dzd === null
              ? null
              : Number(zone.free_delivery_threshold_dzd),
          min_order_dzd:
            zone.min_order_dzd === null ? null : Number(zone.min_order_dzd),
          commune_ids: (zone.commune_ids ?? []).map((id: number | string) => Number(id))
        })) as DeliveryZone[]
      }
    };
  } catch {
    return { status: "error", message: "DATABASE_NOT_READY" };
  }
}

export async function getCustomerAddresses(customerId: string): Promise<DeliveryAddress[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from("delivery_addresses")
      .select("*")
      .eq("customer_id", customerId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false });
    return (data ?? []) as DeliveryAddress[];
  } catch {
    return [];
  }
}

export async function getCustomerOrders(customerId: string): Promise<Order[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) return [];
    return (data ?? []) as Order[];
  } catch {
    return [];
  }
}

export interface CustomerOrderDetail {
  order: Order;
  items: OrderItem[];
  history: OrderStatusHistory[];
}

export async function getCustomerOrderDetail(
  orderId: string,
  customerId: string
): Promise<CustomerOrderDetail | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const supabase = await createSupabaseServerClient();
    const { data: order, error } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .eq("customer_id", customerId)
      .maybeSingle();

    if (error || !order) return null;

    const [itemsResult, historyResult] = await Promise.all([
      supabase
        .from("order_items")
        .select("*")
        .eq("order_id", orderId)
        .order("product_name"),
      supabase
        .from("order_status_history")
        .select("*")
        .eq("order_id", orderId)
        .order("created_at", { ascending: true })
    ]);

    return {
      order: order as Order,
      items: (itemsResult.data ?? []) as OrderItem[],
      history: (historyResult.data ?? []) as OrderStatusHistory[]
    };
  } catch {
    return null;
  }
}
