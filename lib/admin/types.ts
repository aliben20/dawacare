import type {
  DeliveryZone,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentRecordStatus,
  PaymentStatus,
  ProductStatus,
  PurchaseOrderStatus,
  ShipmentStatus,
  StaffListItem,
  StockMovement,
  StorefrontCategory
} from "@/lib/types";

export interface AdminRelation<T> {
  ok: boolean;
  data: T;
  message?: string;
}

export interface AdminOrderRow extends Order {
  customer_name?: string | null;
  customer_phone?: string | null;
}

export interface AdminCustomerRow {
  id: string;
  full_name: string;
  phone: string | null;
  locale: string;
  created_at: string;
  order_count: number;
  total_spent: number;
  last_order_at: string | null;
}

export interface AdminProductRow {
  id: string;
  sku: string;
  slug: string;
  name_fr: string;
  category_id: string;
  category_name: string | null;
  brand_name: string | null;
  price_dzd: number;
  cost_dzd: number | null;
  status: ProductStatus;
  regulatory_class: string;
  is_online_sellable: boolean;
  is_featured: boolean;
  low_stock_threshold: number;
  physical_quantity: number;
  reserved_quantity: number;
  available_quantity: number;
  image_url: string | null;
  updated_at: string;
}

export interface AdminProductDetail {
  product: Record<string, unknown>;
  images: Array<{ id: string; url: string; alt_text: string; sort_order: number }>;
  inventory: {
    physical_quantity: number;
    reserved_quantity: number;
    available_quantity: number;
  } | null;
}

export interface AdminInventoryRow {
  product_id: string;
  sku: string;
  name_fr: string;
  status: ProductStatus;
  low_stock_threshold: number;
  physical_quantity: number;
  reserved_quantity: number;
  available_quantity: number;
  category_name: string | null;
  updated_at: string | null;
}

export interface AdminBatchRow {
  id: string;
  product_id: string;
  product_sku: string;
  product_name: string;
  supplier_name: string | null;
  batch_number: string;
  expiry_date: string | null;
  quantity_received: number;
  quantity_remaining: number;
}

export interface AdminSupplierRow {
  id: string;
  name: string;
  contact_name: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
}

export interface AdminPurchaseOrderRow {
  id: string;
  po_number: string;
  supplier_id: string;
  supplier_name: string | null;
  status: PurchaseOrderStatus;
  expected_at: string | null;
  total_dzd: number;
  notes: string | null;
  created_at: string;
  line_count: number;
  units_ordered: number;
  units_received: number;
}

export interface AdminPurchaseOrderLine {
  id: string;
  product_id: string;
  product_name: string;
  product_sku: string;
  quantity: number;
  received_quantity: number;
  unit_cost_dzd: number;
}

export interface AdminPurchaseOrderDetail {
  id: string;
  po_number: string;
  supplier_id: string;
  supplier_name: string | null;
  status: PurchaseOrderStatus;
  expected_at: string | null;
  total_dzd: number;
  notes: string | null;
  created_at: string;
  lines: AdminPurchaseOrderLine[];
}

export interface AdminDeliveryData {
  zones: Array<DeliveryZone & { is_active: boolean }>;
  couriers: Array<{
    id: string;
    name: string;
    phone: string | null;
    tracking_url_template: string | null;
    is_active: boolean;
  }>;
  orders: Array<{
    id: string;
    order_number: string;
    status: OrderStatus;
    delivery_recipient: string;
    commune_name: string;
    wilaya_code: number;
  }>;
  shipments: Array<{
    id: string;
    order_id: string;
    order_number: string | null;
    courier_name: string | null;
    tracking_number: string | null;
    status: ShipmentStatus;
    fee_dzd: number | null;
    dispatched_at: string | null;
    delivered_at: string | null;
    notes: string | null;
    created_at: string;
  }>;
}

export interface AdminPromotionRow {
  id: string;
  code: string;
  description: string | null;
  type: "percentage" | "fixed";
  value: number;
  min_order_dzd: number;
  starts_at: string;
  ends_at: string | null;
  usage_limit: number | null;
  used_count: number;
  is_active: boolean;
  created_at: string;
}

export interface AdminPaymentRow {
  id: string;
  order_id: string;
  order_number: string | null;
  order_total: number | null;
  amount_dzd: number;
  method: PaymentMethod;
  status: PaymentRecordStatus;
  reference: string | null;
  received_at: string | null;
  reconciled_at: string | null;
  note: string | null;
  created_at: string;
}

export interface AdminPaymentOrder {
  id: string;
  order_number: string;
  total_dzd: number;
  payment_status: PaymentStatus;
  status: OrderStatus;
}

export interface AdminAuditRow {
  id: number;
  actor_email: string | null;
  actor_role: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  before_data: unknown;
  after_data: unknown;
  ip: string | null;
  created_at: string;
}

export interface AdminReportData {
  orderCounts: Record<OrderStatus, number>;
  totalOrders: number;
  deliveredRevenue: number;
  deliveredOrders: number;
  averageOrderValue: number;
  customers: number;
  lowStockCount: number;
  expiringBatches: number;
  topProducts: Array<{
    product_name: string;
    sku: string;
    units: number;
    revenue: number;
  }>;
  movementsLast30: Array<{ movement_type: string; count: number }>;
}

export interface AdminStaffRow extends StaffListItem {
  is_active: boolean;
}

export interface AdminSettings {
  storeName: string;
  whatsapp: string;
  supportEmail: string;
  supportPhone: string;
  announcementFr: string;
  announcementAr: string;
  announcementEn: string;
}

export interface AdminCategoryWithCount extends StorefrontCategory {
  is_active: boolean;
}

export interface AdminBrandRow {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  product_count: number;
}

export interface AdminStockMovementRow extends StockMovement {
  product_sku: string;
  product_name: string;
  actor_email: string | null;
}
