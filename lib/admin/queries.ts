import "server-only";

import { isSupabaseConfigured } from "@/lib/env";
import { isSupabaseAdminConfigured } from "@/lib/env.server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  AdminAuditRow,
  AdminBatchRow,
  AdminBrandRow,
  AdminCategoryWithCount,
  AdminCustomerRow,
  AdminDeliveryData,
  AdminInventoryRow,
  AdminOrderRow,
  AdminPaymentOrder,
  AdminPaymentRow,
  AdminProductDetail,
  AdminProductRow,
  AdminPromotionRow,
  AdminPurchaseOrderDetail,
  AdminPurchaseOrderRow,
  AdminReportData,
  AdminSettings,
  AdminStaffRow,
  AdminStockMovementRow,
  AdminSupplierRow
} from "@/lib/admin/types";
import type {
  DeliveryZone,
  Order,
  OrderItem,
  OrderStatus,
  OrderStatusHistory,
  PaymentMethod,
  PaymentRecordStatus,
  PaymentStatus,
  ProductStatus,
  PurchaseOrderStatus,
  ShipmentStatus,
  StockMovementType
} from "@/lib/types";
import type { StaffRole } from "@/lib/permissions";

export type AdminResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string };

export const ORDER_STATUSES: OrderStatus[] = [
  "submitted",
  "pending_review",
  "confirmed",
  "preparing",
  "dispatched",
  "delivered",
  "rejected",
  "cancelled",
  "failed_delivery"
];

function failure<T>(message: string): AdminResult<T> {
  return { ok: false, message };
}

function ready<T>(): AdminResult<T> | null {
  if (!isSupabaseConfigured || !isSupabaseAdminConfigured) {
    return failure<T>("Supabase n’est pas configuré. Renseignez les variables d’environnement.");
  }
  return null;
}

function searchSafe(value: string): string {
  return value.replace(/[,()%]/g, " ").trim().slice(0, 80);
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function relation(value: unknown): Record<string, unknown> | null {
  if (Array.isArray(value)) return value[0] ? record(value[0]) : null;
  if (value && typeof value === "object") return record(value);
  return null;
}

function numberValue(value: unknown, fallback = 0): number {
  const parsed = Number(value ?? fallback);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export interface AdminDashboardData {
  counts: Record<OrderStatus, number>;
  totalOrders: number;
  activeOrders: number;
  todayOrders: number;
  customers: number;
  deliveredRevenue: number;
  lowStock: AdminInventoryRow[];
  expiringBatches: AdminBatchRow[];
  recentOrders: AdminOrderRow[];
}

export async function getAdminDashboard(): Promise<AdminResult<AdminDashboardData>> {
  const notReady = ready<AdminDashboardData>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const soon = new Date();
    soon.setDate(soon.getDate() + 90);
    const soonDate = soon.toISOString().slice(0, 10);

    const countFor = (status: OrderStatus) =>
      admin
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("status", status);

    const [
      totalResult,
      todayResult,
      customerResult,
      deliveredResult,
      submitted,
      pendingReview,
      confirmed,
      preparing,
      dispatched,
      delivered,
      rejected,
      cancelled,
      failed,
      lowStockResult,
      expiringResult,
      recentResult
    ] = await Promise.all([
      admin.from("orders").select("id", { count: "exact", head: true }),
      admin
        .from("orders")
        .select("id", { count: "exact", head: true })
        .gte("created_at", today.toISOString()),
      admin.from("profiles").select("id", { count: "exact", head: true }),
      admin.from("orders").select("total_dzd").eq("status", "delivered").limit(5000),
      countFor("submitted"),
      countFor("pending_review"),
      countFor("confirmed"),
      countFor("preparing"),
      countFor("dispatched"),
      countFor("delivered"),
      countFor("rejected"),
      countFor("cancelled"),
      countFor("failed_delivery"),
      admin
        .from("products")
        .select(
          "id, sku, name_fr, status, low_stock_threshold, updated_at, categories(name_fr), inventory(physical_quantity, reserved_quantity, available_quantity)"
        )
        .neq("status", "archived")
        .limit(1000),
      admin
        .from("batches")
        .select(
          "id, product_id, batch_number, expiry_date, quantity_received, quantity_remaining, products(sku, name_fr), suppliers(name)"
        )
        .gt("quantity_remaining", 0)
        .not("expiry_date", "is", null)
        .lte("expiry_date", soonDate)
        .order("expiry_date", { ascending: true })
        .limit(20),
      admin
        .from("orders")
        .select("*, profiles(full_name, phone)")
        .order("created_at", { ascending: false })
        .limit(8)
    ]);

    const firstError =
      totalResult.error ||
      todayResult.error ||
      customerResult.error ||
      deliveredResult.error ||
      lowStockResult.error ||
      expiringResult.error ||
      recentResult.error;
    if (firstError) return failure(firstError.message);

    const counts: Record<OrderStatus, number> = {
      submitted: submitted.count ?? 0,
      pending_review: pendingReview.count ?? 0,
      confirmed: confirmed.count ?? 0,
      preparing: preparing.count ?? 0,
      dispatched: dispatched.count ?? 0,
      delivered: delivered.count ?? 0,
      rejected: rejected.count ?? 0,
      cancelled: cancelled.count ?? 0,
      failed_delivery: failed.count ?? 0
    };

    const deliveredRevenue = (deliveredResult.data ?? []).reduce(
      (sum, row) => sum + numberValue(record(row).total_dzd),
      0
    );

    const lowStock = (lowStockResult.data ?? [])
      .map((row) => {
        const item = record(row);
        const inventory = relation(item.inventory);
        return {
          product_id: String(item.id),
          sku: String(item.sku ?? ""),
          name_fr: String(item.name_fr ?? ""),
          status: item.status as ProductStatus,
          low_stock_threshold: numberValue(item.low_stock_threshold, 10),
          physical_quantity: numberValue(inventory?.physical_quantity),
          reserved_quantity: numberValue(inventory?.reserved_quantity),
          available_quantity: numberValue(inventory?.available_quantity),
          category_name: relation(item.categories)
            ? String(relation(item.categories)?.name_fr ?? "")
            : null,
          updated_at: item.updated_at ? String(item.updated_at) : null
        };
      })
      .filter((row) => row.available_quantity <= row.low_stock_threshold)
      .sort((a, b) => a.available_quantity - b.available_quantity)
      .slice(0, 8);

    const expiringBatches = (expiringResult.data ?? []).map((row) => {
      const item = record(row);
      const product = relation(item.products);
      return {
        id: String(item.id),
        product_id: String(item.product_id),
        product_sku: String(product?.sku ?? ""),
        product_name: String(product?.name_fr ?? ""),
        supplier_name: relation(item.suppliers)
          ? String(relation(item.suppliers)?.name ?? "")
          : null,
        batch_number: String(item.batch_number ?? ""),
        expiry_date: item.expiry_date ? String(item.expiry_date) : null,
        quantity_received: numberValue(item.quantity_received),
        quantity_remaining: numberValue(item.quantity_remaining)
      };
    });

    const recentOrders = (recentResult.data ?? []).map((row) => {
      const item = record(row);
      const profile = relation(item.profiles);
      return {
        ...(item as unknown as Order),
        customer_name: profile ? String(profile.full_name ?? "") : null,
        customer_phone: profile?.phone ? String(profile.phone) : null
      };
    });

    return {
      ok: true,
      data: {
        counts,
        totalOrders: totalResult.count ?? 0,
        activeOrders:
          counts.submitted +
          counts.pending_review +
          counts.confirmed +
          counts.preparing +
          counts.dispatched,
        todayOrders: todayResult.count ?? 0,
        customers: customerResult.count ?? 0,
        deliveredRevenue,
        lowStock,
        expiringBatches,
        recentOrders
      }
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminOrders(options: {
  search?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}): Promise<AdminResult<{ orders: AdminOrderRow[]; total: number }>> {
  const notReady = ready<{ orders: AdminOrderRow[]; total: number }>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const pageSize = Math.min(Math.max(options.pageSize ?? 20, 1), 100);
    const page = Math.max(options.page ?? 1, 1);
    let query = admin
      .from("orders")
      .select("*, profiles(full_name, phone)", { count: "exact" })
      .order("created_at", { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1);

    const search = options.search ? searchSafe(options.search) : "";
    if (search) {
      query = query.or(
        `order_number.ilike.%${search}%,delivery_recipient.ilike.%${search}%,delivery_phone.ilike.%${search}%`
      );
    }
    if (options.status && ORDER_STATUSES.includes(options.status as OrderStatus)) {
      query = query.eq("status", options.status);
    }

    const { data, error, count } = await query;
    if (error) return failure(error.message);

    const orders = (data ?? []).map((row) => {
      const item = record(row);
      const profile = relation(item.profiles);
      return {
        ...(item as unknown as Order),
        customer_name: profile ? String(profile.full_name ?? "") : null,
        customer_phone: profile?.phone ? String(profile.phone) : null
      };
    });
    return { ok: true, data: { orders, total: count ?? 0 } };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export interface AdminOrderDetailData {
  order: Order;
  customer: { id: string; full_name: string; phone: string | null } | null;
  items: OrderItem[];
  history: OrderStatusHistory[];
  payments: Array<{
    id: string;
    amount_dzd: number;
    method: PaymentMethod;
    status: PaymentRecordStatus;
    reference: string | null;
    received_at: string | null;
    note: string | null;
    created_at: string;
  }>;
  shipment: {
    id: string;
    courier_id: string | null;
    tracking_number: string | null;
    status: ShipmentStatus;
    fee_dzd: number | null;
    notes: string | null;
  } | null;
}

export async function getAdminOrderDetail(
  id: string
): Promise<AdminResult<AdminOrderDetailData | null>> {
  const notReady = ready<AdminOrderDetailData | null>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const { data: orderRow, error } = await admin
      .from("orders")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) return failure(error.message);
    if (!orderRow) return { ok: true, data: null };

    const order = orderRow as Order;
    const [profileResult, itemsResult, historyResult, paymentsResult, shipmentResult] =
      await Promise.all([
        admin
          .from("profiles")
          .select("id, full_name, phone")
          .eq("id", order.customer_id)
          .maybeSingle(),
        admin
          .from("order_items")
          .select("*")
          .eq("order_id", id)
          .order("product_name"),
        admin
          .from("order_status_history")
          .select("*")
          .eq("order_id", id)
          .order("created_at", { ascending: true }),
        admin
          .from("payments")
          .select("*")
          .eq("order_id", id)
          .order("created_at", { ascending: false }),
        admin.from("shipments").select("*").eq("order_id", id).maybeSingle()
      ]);

    const joinedError =
      profileResult.error ||
      itemsResult.error ||
      historyResult.error ||
      paymentsResult.error ||
      shipmentResult.error;
    if (joinedError) return failure(joinedError.message);

    return {
      ok: true,
      data: {
        order,
        customer: profileResult.data
          ? {
              id: String(profileResult.data.id),
              full_name: String(profileResult.data.full_name ?? ""),
              phone: profileResult.data.phone
                ? String(profileResult.data.phone)
                : null
            }
          : null,
        items: (itemsResult.data ?? []) as OrderItem[],
        history: (historyResult.data ?? []) as OrderStatusHistory[],
        payments: (paymentsResult.data ?? []).map((row) => ({
          id: String(row.id),
          amount_dzd: numberValue(row.amount_dzd),
          method: row.method as PaymentMethod,
          status: row.status as PaymentRecordStatus,
          reference: row.reference ? String(row.reference) : null,
          received_at: row.received_at ? String(row.received_at) : null,
          note: row.note ? String(row.note) : null,
          created_at: String(row.created_at)
        })),
        shipment: shipmentResult.data
          ? {
              id: String(shipmentResult.data.id),
              courier_id: shipmentResult.data.courier_id
                ? String(shipmentResult.data.courier_id)
                : null,
              tracking_number: shipmentResult.data.tracking_number
                ? String(shipmentResult.data.tracking_number)
                : null,
              status: shipmentResult.data.status as ShipmentStatus,
              fee_dzd:
                shipmentResult.data.fee_dzd === null
                  ? null
                  : numberValue(shipmentResult.data.fee_dzd),
              notes: shipmentResult.data.notes
                ? String(shipmentResult.data.notes)
                : null
            }
          : null
      }
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminCustomers(
  search?: string
): Promise<AdminResult<AdminCustomerRow[]>> {
  const notReady = ready<AdminCustomerRow[]>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    let profileQuery = admin
      .from("profiles")
      .select("id, full_name, phone, locale, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    const clean = search ? searchSafe(search) : "";
    if (clean) profileQuery = profileQuery.ilike("full_name", `%${clean}%`);

    const { data, error } = await profileQuery;
    if (error) return failure(error.message);

    const ids = (data ?? []).map((row) => String(row.id));
    const orderRows = ids.length
      ? (
          await admin
            .from("orders")
            .select("customer_id, total_dzd, status, created_at")
            .in("customer_id", ids)
            .limit(2000)
        ).data ?? []
      : [];

    const stats = new Map<string, { count: number; spent: number; last: string | null }>();
    orderRows.forEach((row) => {
      const key = String(row.customer_id);
      const current = stats.get(key) ?? { count: 0, spent: 0, last: null };
      current.count += 1;
      if (row.status === "delivered") current.spent += numberValue(row.total_dzd);
      if (!current.last || String(row.created_at) > current.last) {
        current.last = String(row.created_at);
      }
      stats.set(key, current);
    });

    return {
      ok: true,
      data: (data ?? []).map((row) => {
        const current = stats.get(String(row.id));
        return {
          id: String(row.id),
          full_name: String(row.full_name ?? ""),
          phone: row.phone ? String(row.phone) : null,
          locale: String(row.locale ?? "fr"),
          created_at: String(row.created_at),
          order_count: current?.count ?? 0,
          total_spent: current?.spent ?? 0,
          last_order_at: current?.last ?? null
        };
      })
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminProducts(options: {
  search?: string;
  status?: string;
  categoryId?: string;
  page?: number;
  pageSize?: number;
}): Promise<AdminResult<{ products: AdminProductRow[]; total: number }>> {
  const notReady = ready<{ products: AdminProductRow[]; total: number }>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const pageSize = Math.min(Math.max(options.pageSize ?? 25, 1), 100);
    const page = Math.max(options.page ?? 1, 1);
    let query = admin
      .from("products")
      .select(
        "id, sku, slug, name_fr, category_id, price_dzd, cost_dzd, status, regulatory_class, is_online_sellable, is_featured, low_stock_threshold, updated_at, categories(name_fr), brands(name), inventory(physical_quantity, reserved_quantity, available_quantity), product_images(url, sort_order)",
        { count: "exact" }
      )
      .order("updated_at", { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1);

    const clean = options.search ? searchSafe(options.search) : "";
    if (clean) {
      query = query.or(`name_fr.ilike.%${clean}%,sku.ilike.%${clean}%`);
    }
    if (options.status && ["draft", "active", "archived"].includes(options.status)) {
      query = query.eq("status", options.status);
    }
    if (options.categoryId) query = query.eq("category_id", options.categoryId);

    const { data, error, count } = await query;
    if (error) return failure(error.message);

    const products = (data ?? []).map((row) => {
      const item = record(row);
      const inventory = relation(item.inventory);
      const images = Array.isArray(item.product_images) ? item.product_images : [];
      const firstImage = images
        .map(record)
        .sort((a, b) => numberValue(a.sort_order) - numberValue(b.sort_order))[0];
      return {
        id: String(item.id),
        sku: String(item.sku ?? ""),
        slug: String(item.slug ?? ""),
        name_fr: String(item.name_fr ?? ""),
        category_id: String(item.category_id ?? ""),
        category_name: relation(item.categories)
          ? String(relation(item.categories)?.name_fr ?? "")
          : null,
        brand_name: relation(item.brands) ? String(relation(item.brands)?.name ?? "") : null,
        price_dzd: numberValue(item.price_dzd),
        cost_dzd: item.cost_dzd === null ? null : numberValue(item.cost_dzd),
        status: item.status as ProductStatus,
        regulatory_class: String(item.regulatory_class ?? "otc"),
        is_online_sellable: Boolean(item.is_online_sellable),
        is_featured: Boolean(item.is_featured),
        low_stock_threshold: numberValue(item.low_stock_threshold, 10),
        physical_quantity: numberValue(inventory?.physical_quantity),
        reserved_quantity: numberValue(inventory?.reserved_quantity),
        available_quantity: numberValue(inventory?.available_quantity),
        image_url: firstImage?.url ? String(firstImage.url) : null,
        updated_at: String(item.updated_at ?? "")
      };
    });

    return { ok: true, data: { products, total: count ?? 0 } };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminProductDetail(
  id: string
): Promise<AdminResult<AdminProductDetail | null>> {
  const notReady = ready<AdminProductDetail | null>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const [{ data: product, error }, imagesResult, inventoryResult] = await Promise.all([
      admin.from("products").select("*").eq("id", id).maybeSingle(),
      admin
        .from("product_images")
        .select("id, url, alt_text, sort_order")
        .eq("product_id", id)
        .order("sort_order"),
      admin
        .from("inventory")
        .select("physical_quantity, reserved_quantity, available_quantity")
        .eq("product_id", id)
        .maybeSingle()
    ]);

    const joinedError = error || imagesResult.error || inventoryResult.error;
    if (joinedError) return failure(joinedError.message);
    if (!product) return { ok: true, data: null };

    return {
      ok: true,
      data: {
        product: product as Record<string, unknown>,
        images: (imagesResult.data ?? []).map((row) => ({
          id: String(row.id),
          url: String(row.url),
          alt_text: String(row.alt_text ?? ""),
          sort_order: numberValue(row.sort_order)
        })),
        inventory: inventoryResult.data
          ? {
              physical_quantity: numberValue(inventoryResult.data.physical_quantity),
              reserved_quantity: numberValue(inventoryResult.data.reserved_quantity),
              available_quantity: numberValue(inventoryResult.data.available_quantity)
            }
          : null
      }
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getCatalogueOptions(): Promise<
  AdminResult<{
    categories: Array<{ id: string; name_fr: string; is_active: boolean }>;
    brands: Array<{ id: string; name: string; is_active: boolean }>;
  }>
> {
  const notReady = ready<{
    categories: Array<{ id: string; name_fr: string; is_active: boolean }>;
    brands: Array<{ id: string; name: string; is_active: boolean }>;
  }>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const [categoriesResult, brandsResult] = await Promise.all([
      admin.from("categories").select("id, name_fr, is_active").order("sort_order"),
      admin.from("brands").select("id, name, is_active").order("name")
    ]);
    const error = categoriesResult.error || brandsResult.error;
    if (error) return failure(error.message);
    return {
      ok: true,
      data: {
        categories: (categoriesResult.data ?? []).map((row) => ({
          id: String(row.id),
          name_fr: String(row.name_fr),
          is_active: Boolean(row.is_active)
        })),
        brands: (brandsResult.data ?? []).map((row) => ({
          id: String(row.id),
          name: String(row.name),
          is_active: Boolean(row.is_active)
        }))
      }
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminCategories(): Promise<
  AdminResult<{ categories: AdminCategoryWithCount[]; brands: AdminBrandRow[] }>
> {
  const notReady = ready<{ categories: AdminCategoryWithCount[]; brands: AdminBrandRow[] }>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const [categoriesResult, brandsResult, productsResult] = await Promise.all([
      admin
        .from("categories")
        .select(
          "id, slug, name_fr, name_ar, name_en, description_fr, description_ar, description_en, sort_order, is_active"
        )
        .order("sort_order"),
      admin.from("brands").select("id, name, slug, is_active").order("name"),
      admin.from("products").select("id, category_id, brand_id")
    ]);
    const error = categoriesResult.error || brandsResult.error || productsResult.error;
    if (error) return failure(error.message);

    const productRows = productsResult.data ?? [];
    const categoryCounts = new Map<string, number>();
    const brandCounts = new Map<string, number>();
    productRows.forEach((row) => {
      if (row.category_id) {
        const key = String(row.category_id);
        categoryCounts.set(key, (categoryCounts.get(key) ?? 0) + 1);
      }
      if (row.brand_id) {
        const key = String(row.brand_id);
        brandCounts.set(key, (brandCounts.get(key) ?? 0) + 1);
      }
    });

    return {
      ok: true,
      data: {
        categories: (categoriesResult.data ?? []).map((row) => ({
          id: String(row.id),
          slug: String(row.slug),
          name_fr: String(row.name_fr),
          name_ar: String(row.name_ar),
          name_en: String(row.name_en),
          description_fr: row.description_fr ? String(row.description_fr) : null,
          description_ar: row.description_ar ? String(row.description_ar) : null,
          description_en: row.description_en ? String(row.description_en) : null,
          sort_order: numberValue(row.sort_order),
          is_active: Boolean(row.is_active),
          product_count: categoryCounts.get(String(row.id)) ?? 0
        })),
        brands: (brandsResult.data ?? []).map((row) => ({
          id: String(row.id),
          name: String(row.name),
          slug: String(row.slug),
          is_active: Boolean(row.is_active),
          product_count: brandCounts.get(String(row.id)) ?? 0
        }))
      }
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminInventory(options: {
  search?: string;
  lowOnly?: boolean;
}): Promise<AdminResult<AdminInventoryRow[]>> {
  const notReady = ready<AdminInventoryRow[]>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    let query = admin
      .from("products")
      .select(
        "id, sku, name_fr, status, low_stock_threshold, updated_at, categories(name_fr), inventory(physical_quantity, reserved_quantity, available_quantity, updated_at)"
      )
      .order("name_fr")
      .limit(1000);

    const clean = options.search ? searchSafe(options.search) : "";
    if (clean) query = query.or(`name_fr.ilike.%${clean}%,sku.ilike.%${clean}%`);

    const { data, error } = await query;
    if (error) return failure(error.message);

    const rows = (data ?? []).map((row) => {
      const item = record(row);
      const inventory = relation(item.inventory);
      return {
        product_id: String(item.id),
        sku: String(item.sku ?? ""),
        name_fr: String(item.name_fr ?? ""),
        status: item.status as ProductStatus,
        low_stock_threshold: numberValue(item.low_stock_threshold, 10),
        physical_quantity: numberValue(inventory?.physical_quantity),
        reserved_quantity: numberValue(inventory?.reserved_quantity),
        available_quantity: numberValue(inventory?.available_quantity),
        category_name: relation(item.categories)
          ? String(relation(item.categories)?.name_fr ?? "")
          : null,
        updated_at: inventory?.updated_at ? String(inventory.updated_at) : null
      };
    });

    return {
      ok: true,
      data: options.lowOnly
        ? rows.filter((row) => row.available_quantity <= row.low_stock_threshold)
        : rows
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminMovements(
  limit = 50
): Promise<AdminResult<AdminStockMovementRow[]>> {
  const notReady = ready<AdminStockMovementRow[]>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("stock_movements")
      .select("*, products(sku, name_fr)")
      .order("created_at", { ascending: false })
      .limit(Math.min(Math.max(limit, 1), 200));
    if (error) return failure(error.message);

    const actorIds = [...new Set((data ?? []).map((row) => row.created_by).filter(Boolean))];
    const emails = new Map<string, string>();
    if (actorIds.length) {
      const users = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
      (users.data?.users ?? []).forEach((user) => {
        if (user.email) emails.set(user.id, user.email);
      });
    }

    return {
      ok: true,
      data: (data ?? []).map((row) => {
        const item = record(row);
        const product = relation(item.products);
        return {
          ...(item as unknown as AdminStockMovementRow),
          movement_type: item.movement_type as StockMovementType,
          product_sku: String(product?.sku ?? ""),
          product_name: String(product?.name_fr ?? ""),
          actor_email: item.created_by
            ? emails.get(String(item.created_by)) ?? null
            : null
        };
      })
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminBatches(options: {
  expiringOnly?: boolean;
  includeEmpty?: boolean;
}): Promise<AdminResult<AdminBatchRow[]>> {
  const notReady = ready<AdminBatchRow[]>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    let query = admin
      .from("batches")
      .select(
        "id, product_id, batch_number, expiry_date, quantity_received, quantity_remaining, products(sku, name_fr), suppliers(name)"
      )
      .order("expiry_date", { ascending: true, nullsFirst: false })
      .limit(500);

    if (!options.includeEmpty) query = query.gt("quantity_remaining", 0);
    if (options.expiringOnly) {
      const soon = new Date();
      soon.setDate(soon.getDate() + 90);
      query = query
        .not("expiry_date", "is", null)
        .lte("expiry_date", soon.toISOString().slice(0, 10));
    }

    const { data, error } = await query;
    if (error) return failure(error.message);

    return {
      ok: true,
      data: (data ?? []).map((row) => {
        const item = record(row);
        const product = relation(item.products);
        return {
          id: String(item.id),
          product_id: String(item.product_id),
          product_sku: String(product?.sku ?? ""),
          product_name: String(product?.name_fr ?? ""),
          supplier_name: relation(item.suppliers)
            ? String(relation(item.suppliers)?.name ?? "")
            : null,
          batch_number: String(item.batch_number ?? ""),
          expiry_date: item.expiry_date ? String(item.expiry_date) : null,
          quantity_received: numberValue(item.quantity_received),
          quantity_remaining: numberValue(item.quantity_remaining)
        };
      })
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminSuppliers(): Promise<AdminResult<AdminSupplierRow[]>> {
  const notReady = ready<AdminSupplierRow[]>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin.from("suppliers").select("*").order("name");
    if (error) return failure(error.message);
    return {
      ok: true,
      data: (data ?? []).map((row) => ({
        id: String(row.id),
        name: String(row.name),
        contact_name: row.contact_name ? String(row.contact_name) : null,
        phone: row.phone ? String(row.phone) : null,
        email: row.email ? String(row.email) : null,
        address: row.address ? String(row.address) : null,
        notes: row.notes ? String(row.notes) : null,
        is_active: Boolean(row.is_active),
        created_at: String(row.created_at)
      }))
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminPurchaseOrders(): Promise<
  AdminResult<AdminPurchaseOrderRow[]>
> {
  const notReady = ready<AdminPurchaseOrderRow[]>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("purchase_orders")
      .select(
        "id, po_number, supplier_id, status, expected_at, total_dzd, notes, created_at, suppliers(name), purchase_order_items(quantity, received_quantity)"
      )
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) return failure(error.message);

    return {
      ok: true,
      data: (data ?? []).map((row) => {
        const item = record(row);
        const lines = Array.isArray(item.purchase_order_items)
          ? item.purchase_order_items.map(record)
          : [];
        return {
          id: String(item.id),
          po_number: String(item.po_number),
          supplier_id: String(item.supplier_id),
          supplier_name: relation(item.suppliers)
            ? String(relation(item.suppliers)?.name ?? "")
            : null,
          status: item.status as PurchaseOrderStatus,
          expected_at: item.expected_at ? String(item.expected_at) : null,
          total_dzd: numberValue(item.total_dzd),
          notes: item.notes ? String(item.notes) : null,
          created_at: String(item.created_at),
          line_count: lines.length,
          units_ordered: lines.reduce((sum, line) => sum + numberValue(line.quantity), 0),
          units_received: lines.reduce(
            (sum, line) => sum + numberValue(line.received_quantity),
            0
          )
        };
      })
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminPurchaseOrderDetail(
  id: string
): Promise<AdminResult<AdminPurchaseOrderDetail | null>> {
  const notReady = ready<AdminPurchaseOrderDetail | null>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const { data: po, error } = await admin
      .from("purchase_orders")
      .select("*, suppliers(name)")
      .eq("id", id)
      .maybeSingle();
    if (error) return failure(error.message);
    if (!po) return { ok: true, data: null };

    const { data: lines, error: linesError } = await admin
      .from("purchase_order_items")
      .select("id, product_id, quantity, received_quantity, unit_cost_dzd, products(sku, name_fr)")
      .eq("purchase_order_id", id)
      .order("id");
    if (linesError) return failure(linesError.message);

    return {
      ok: true,
      data: {
        id: String(po.id),
        po_number: String(po.po_number),
        supplier_id: String(po.supplier_id),
        supplier_name: relation(po.suppliers)
          ? String(relation(po.suppliers)?.name ?? "")
          : null,
        status: po.status as PurchaseOrderStatus,
        expected_at: po.expected_at ? String(po.expected_at) : null,
        total_dzd: numberValue(po.total_dzd),
        notes: po.notes ? String(po.notes) : null,
        created_at: String(po.created_at),
        lines: (lines ?? []).map((row) => {
          const item = record(row);
          const product = relation(item.products);
          return {
            id: String(item.id),
            product_id: String(item.product_id),
            product_name: String(product?.name_fr ?? ""),
            product_sku: String(product?.sku ?? ""),
            quantity: numberValue(item.quantity),
            received_quantity: numberValue(item.received_quantity),
            unit_cost_dzd: numberValue(item.unit_cost_dzd)
          };
        })
      }
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminDelivery(): Promise<AdminResult<AdminDeliveryData>> {  const notReady = ready<AdminDeliveryData>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const [zonesResult, zoneCommunesResult, couriersResult, shipmentsResult, ordersResult] =
      await Promise.all([
        admin
          .from("delivery_zones")
          .select("*, wilayas(name_fr, name_ar, name_en)")
          .order("wilaya_code"),
        admin.from("delivery_zone_communes").select("zone_id, commune_id"),
        admin.from("couriers").select("*").order("name"),
        admin
          .from("shipments")
          .select("*, orders(order_number), couriers(name)")
          .order("created_at", { ascending: false })
          .limit(100),
        admin
          .from("orders")
          .select("id, order_number, status, delivery_recipient, commune_name, wilaya_code")
          .in("status", ["confirmed", "preparing", "dispatched"])
          .order("created_at", { ascending: false })
          .limit(200)
      ]);

    const error =
      zonesResult.error ||
      zoneCommunesResult.error ||
      couriersResult.error ||
      shipmentsResult.error ||
      ordersResult.error;
    if (error) return failure(error.message);

    const zoneCommunes = new Map<string, number[]>();
    (zoneCommunesResult.data ?? []).forEach((row) => {
      const key = String(row.zone_id);
      zoneCommunes.set(key, [...(zoneCommunes.get(key) ?? []), numberValue(row.commune_id)]);
    });

    return {
      ok: true,
      data: {
        zones: (zonesResult.data ?? []).map((row) => {
          const item = record(row);
          const wilaya = relation(item.wilayas);
          return {
            id: String(item.id),
            name: String(item.name),
            wilaya_code: numberValue(item.wilaya_code),
            wilaya_name_fr: String(wilaya?.name_fr ?? ""),
            wilaya_name_ar: String(wilaya?.name_ar ?? ""),
            wilaya_name_en: String(wilaya?.name_en ?? ""),
            fee_dzd: numberValue(item.fee_dzd),
            free_delivery_threshold_dzd:
              item.free_delivery_threshold_dzd === null
                ? null
                : numberValue(item.free_delivery_threshold_dzd),
            min_order_dzd:
              item.min_order_dzd === null ? null : numberValue(item.min_order_dzd),
            estimated_days_min:
              item.estimated_days_min === null
                ? null
                : numberValue(item.estimated_days_min),
            estimated_days_max:
              item.estimated_days_max === null
                ? null
                : numberValue(item.estimated_days_max),
            covers_all_communes: Boolean(item.covers_all_communes),
            commune_ids: zoneCommunes.get(String(item.id)) ?? [],
            is_active: Boolean(item.is_active)
          };
        }) as Array<DeliveryZone & { is_active: boolean }>,
        couriers: (couriersResult.data ?? []).map((row) => ({
          id: String(row.id),
          name: String(row.name),
          phone: row.phone ? String(row.phone) : null,
          tracking_url_template: row.tracking_url_template
            ? String(row.tracking_url_template)
            : null,
          is_active: Boolean(row.is_active)
        })),
        orders: (ordersResult.data ?? []).map((row) => ({
          id: String(row.id),
          order_number: String(row.order_number),
          status: row.status as OrderStatus,
          delivery_recipient: String(row.delivery_recipient),
          commune_name: String(row.commune_name),
          wilaya_code: numberValue(row.wilaya_code)
        })),
        shipments: (shipmentsResult.data ?? []).map((row) => {
          const item = record(row);
          return {
            id: String(item.id),
            order_id: String(item.order_id),
            order_number: relation(item.orders)
              ? String(relation(item.orders)?.order_number ?? "")
              : null,
            courier_name: relation(item.couriers)
              ? String(relation(item.couriers)?.name ?? "")
              : null,
            tracking_number: item.tracking_number ? String(item.tracking_number) : null,
            status: item.status as ShipmentStatus,
            fee_dzd: item.fee_dzd === null ? null : numberValue(item.fee_dzd),
            dispatched_at: item.dispatched_at ? String(item.dispatched_at) : null,
            delivered_at: item.delivered_at ? String(item.delivered_at) : null,
            notes: item.notes ? String(item.notes) : null,
            created_at: String(item.created_at)
          };
        })
      }
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminPromotions(): Promise<AdminResult<AdminPromotionRow[]>> {
  const notReady = ready<AdminPromotionRow[]>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("promotions")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) return failure(error.message);
    return {
      ok: true,
      data: (data ?? []).map((row) => ({
        id: String(row.id),
        code: String(row.code),
        description: row.description ? String(row.description) : null,
        type: row.type as "percentage" | "fixed",
        value: numberValue(row.value),
        min_order_dzd: numberValue(row.min_order_dzd),
        starts_at: String(row.starts_at),
        ends_at: row.ends_at ? String(row.ends_at) : null,
        usage_limit: row.usage_limit === null ? null : numberValue(row.usage_limit),
        used_count: numberValue(row.used_count),
        is_active: Boolean(row.is_active),
        created_at: String(row.created_at)
      }))
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminPayments(): Promise<
  AdminResult<{ payments: AdminPaymentRow[]; openOrders: AdminPaymentOrder[] }>
> {
  const notReady = ready<{ payments: AdminPaymentRow[]; openOrders: AdminPaymentOrder[] }>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const [paymentsResult, ordersResult] = await Promise.all([
      admin
        .from("payments")
        .select("*, orders(order_number, total_dzd)")
        .order("created_at", { ascending: false })
        .limit(100),
      admin
        .from("orders")
        .select("id, order_number, total_dzd, payment_status, status")
        .in("payment_status", ["unpaid", "pending", "failed"])
        .in("status", [
          "submitted",
          "pending_review",
          "confirmed",
          "preparing",
          "dispatched",
          "delivered",
          "failed_delivery"
        ])
        .order("created_at", { ascending: false })
        .limit(100)
    ]);
    const error = paymentsResult.error || ordersResult.error;
    if (error) return failure(error.message);

    return {
      ok: true,
      data: {
        payments: (paymentsResult.data ?? []).map((row) => {
          const item = record(row);
          const order = relation(item.orders);
          return {
            id: String(item.id),
            order_id: String(item.order_id),
            order_number: order ? String(order.order_number ?? "") : null,
            order_total: order ? numberValue(order.total_dzd) : null,
            amount_dzd: numberValue(item.amount_dzd),
            method: item.method as PaymentMethod,
            status: item.status as PaymentRecordStatus,
            reference: item.reference ? String(item.reference) : null,
            received_at: item.received_at ? String(item.received_at) : null,
            reconciled_at: item.reconciled_at ? String(item.reconciled_at) : null,
            note: item.note ? String(item.note) : null,
            created_at: String(item.created_at)
          };
        }),
        openOrders: (ordersResult.data ?? []).map((row) => ({
          id: String(row.id),
          order_number: String(row.order_number),
          total_dzd: numberValue(row.total_dzd),
          payment_status: row.payment_status as PaymentStatus,
          status: row.status as OrderStatus
        }))
      }
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminReports(): Promise<AdminResult<AdminReportData>> {
  const notReady = ready<AdminReportData>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const since = new Date();
    since.setDate(since.getDate() - 30);
    const soon = new Date();
    soon.setDate(soon.getDate() + 90);

    const countFor = (status: OrderStatus) =>
      admin
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("status", status);

    const [
      counts,
      deliveredResult,
      customersResult,
      inventoryResult,
      batchesResult,
      topItemsResult,
      movementsResult
    ] = await Promise.all([
      Promise.all(ORDER_STATUSES.map((status) => countFor(status))),
      admin.from("orders").select("total_dzd").eq("status", "delivered").limit(5000),
      admin.from("profiles").select("id", { count: "exact", head: true }),
      admin
        .from("products")
        .select("low_stock_threshold, inventory(available_quantity)")
        .neq("status", "archived")
        .limit(1000),
      admin
        .from("batches")
        .select("id", { count: "exact", head: true })
        .gt("quantity_remaining", 0)
        .not("expiry_date", "is", null)
        .lte("expiry_date", soon.toISOString().slice(0, 10)),
      admin
        .from("order_items")
        .select("product_name, sku, quantity, line_total_dzd, orders!inner(status)")
        .eq("orders.status", "delivered")
        .limit(3000),
      admin
        .from("stock_movements")
        .select("movement_type")
        .gte("created_at", since.toISOString())
        .limit(3000)
    ]);

    const orderCounts = {} as Record<OrderStatus, number>;
    ORDER_STATUSES.forEach((status, index) => {
      orderCounts[status] = counts[index]?.count ?? 0;
    });

    const deliveredRows = deliveredResult.data ?? [];
    const deliveredRevenue = deliveredRows.reduce(
      (sum, row) => sum + numberValue(record(row).total_dzd),
      0
    );

    const inventoryRows = (inventoryResult.data ?? []).map(record);
    const lowStockCount = inventoryRows.filter((row) => {
      const inventory = relation(row.inventory);
      return (
        numberValue(inventory?.available_quantity) <= numberValue(row.low_stock_threshold, 10)
      );
    }).length;

    const productMap = new Map<string, { units: number; revenue: number }>();
    (topItemsResult.data ?? []).forEach((row) => {
      const key = `${String(row.sku)} · ${String(row.product_name)}`;
      const current = productMap.get(key) ?? { units: 0, revenue: 0 };
      current.units += numberValue(row.quantity);
      current.revenue += numberValue(row.line_total_dzd);
      productMap.set(key, current);
    });
    const topProducts = [...productMap.entries()]
      .map(([key, value]) => {
        const [sku, product_name] = key.split(" · ");
        return { sku, product_name, units: value.units, revenue: value.revenue };
      })
      .sort((a, b) => b.units - a.units)
      .slice(0, 8);

    const movementCounts = new Map<string, number>();
    (movementsResult.data ?? []).forEach((row) => {
      const key = String(row.movement_type);
      movementCounts.set(key, (movementCounts.get(key) ?? 0) + 1);
    });

    const totalOrders = ORDER_STATUSES.reduce(
      (sum, status) => sum + orderCounts[status],
      0
    );
    const deliveredOrders = orderCounts.delivered;

    return {
      ok: true,
      data: {
        orderCounts,
        totalOrders,
        deliveredRevenue,
        deliveredOrders,
        averageOrderValue: deliveredOrders > 0 ? deliveredRevenue / deliveredOrders : 0,
        customers: customersResult.count ?? 0,
        lowStockCount,
        expiringBatches: batchesResult.count ?? 0,
        topProducts,
        movementsLast30: [...movementCounts.entries()].map(([movement_type, count]) => ({
          movement_type,
          count
        }))
      }
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminStaff(): Promise<AdminResult<AdminStaffRow[]>> {
  const notReady = ready<AdminStaffRow[]>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("staff_members")
      .select("*")
      .order("created_at");
    if (error) return failure(error.message);

    const ids = (data ?? []).map((row) => String(row.user_id));
    const profiles = ids.length
      ? (
          await admin
            .from("profiles")
            .select("id, full_name")
            .in("id", ids)
        ).data ?? []
      : [];
    const names = new Map(profiles.map((row) => [String(row.id), String(row.full_name ?? "")]));

    const users = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
    const emails = new Map<string, string>();
    (users.data?.users ?? []).forEach((user) => {
      if (user.email) emails.set(user.id, user.email);
    });

    return {
      ok: true,
      data: (data ?? []).map((row) => ({
        user_id: String(row.user_id),
        role: row.role as StaffRole,
        is_active: Boolean(row.is_active),
        created_at: String(row.created_at),
        updated_at: String(row.updated_at),
        email: emails.get(String(row.user_id)) ?? null,
        full_name: names.get(String(row.user_id)) ?? null
      }))
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminAuditLogs(limit = 100): Promise<AdminResult<AdminAuditRow[]>> {
  const notReady = ready<AdminAuditRow[]>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("audit_logs")
      .select(
        "id, actor_email, actor_role, action, entity_type, entity_id, before_data, after_data, ip, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(Math.min(Math.max(limit, 1), 200));
    if (error) return failure(error.message);
    return {
      ok: true,
      data: (data ?? []).map((row) => ({
        id: numberValue(row.id),
        actor_email: row.actor_email ? String(row.actor_email) : null,
        actor_role: row.actor_role ? String(row.actor_role) : null,
        action: String(row.action),
        entity_type: String(row.entity_type),
        entity_id: row.entity_id ? String(row.entity_id) : null,
        before_data: row.before_data,
        after_data: row.after_data,
        ip: row.ip ? String(row.ip) : null,
        created_at: String(row.created_at)
      }))
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminSettings(): Promise<AdminResult<AdminSettings>> {  const notReady = ready<AdminSettings>();
  if (notReady) return notReady;

  try {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin.from("settings").select("key, value");
    if (error) return failure(error.message);
    const map = new Map<string, unknown>();
    (data ?? []).forEach((row) => map.set(String(row.key), row.value));
    const text = (key: string) =>
      typeof map.get(key) === "string" ? String(map.get(key)) : "";
    return {
      ok: true,
      data: {
        storeName: text("store_name") || "DAWACARE",
        whatsapp: text("pharmacy_whatsapp"),
        supportEmail: text("support_email"),
        supportPhone: text("support_phone"),
        announcementFr: text("announcement_fr"),
        announcementAr: text("announcement_ar"),
        announcementEn: text("announcement_en")
      }
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}

export async function getAdminWilayas(): Promise<
  AdminResult<Array<{ code: number; name_fr: string; name_ar: string }>>
> {
  const notReady = ready<Array<{ code: number; name_fr: string; name_ar: string }>>();
  if (notReady) return notReady;
  try {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("wilayas")
      .select("code, name_fr, name_ar")
      .order("code");
    if (error) return failure(error.message);
    return {
      ok: true,
      data: (data ?? []).map((row) => ({
        code: numberValue(row.code),
        name_fr: String(row.name_fr),
        name_ar: String(row.name_ar)
      }))
    };
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Erreur de base de données.");
  }
}
