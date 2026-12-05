import type { StaffRole } from "@/lib/permissions";

export type Locale = "fr" | "ar" | "en";

export type OrderStatus =
  | "submitted"
  | "pending_review"
  | "confirmed"
  | "preparing"
  | "dispatched"
  | "delivered"
  | "rejected"
  | "cancelled"
  | "failed_delivery";

export type PaymentStatus =
  | "unpaid"
  | "pending"
  | "paid"
  | "partially_refunded"
  | "refunded"
  | "failed";

export type PaymentMethod = "cash_on_delivery" | "bank_transfer" | "card" | "other";

export type PaymentRecordStatus = "pending" | "confirmed" | "failed" | "refunded";

export type ProductStatus = "draft" | "active" | "archived";

export type RegulatoryClass =
  | "otc"
  | "parapharmacy"
  | "medical_device"
  | "supplement"
  | "prescription"
  | "controlled";

export type ShipmentStatus =
  | "pending"
  | "dispatched"
  | "in_transit"
  | "delivered"
  | "failed"
  | "returned";

export type PurchaseOrderStatus =
  | "draft"
  | "ordered"
  | "partially_received"
  | "received"
  | "cancelled";

export type StockMovementType =
  | "receipt"
  | "reservation"
  | "reservation_release"
  | "sale"
  | "adjustment"
  | "return"
  | "damage"
  | "transfer";

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  locale: Locale;
  created_at: string;
  updated_at: string;
}

export interface StaffMember {
  user_id: string;
  role: StaffRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StorefrontProduct {
  id: string;
  slug: string;
  name_fr: string;
  name_ar: string;
  name_en: string;
  short_description_fr: string | null;
  short_description_ar: string | null;
  short_description_en: string | null;
  description_fr: string | null;
  description_ar: string | null;
  description_en: string | null;
  price_dzd: number;
  regulatory_class: RegulatoryClass;
  is_featured: boolean;
  category_id: string;
  category_slug: string;
  category_name_fr: string;
  category_name_ar: string;
  category_name_en: string;
  brand_name: string | null;
  in_stock: boolean;
  image_url: string | null;
  image_alt: string | null;
  created_at: string;
  /** Computed in the data layer: created within the new-arrival window. */
  is_new: boolean;
}

export interface StorefrontCategory {
  id: string;
  slug: string;
  name_fr: string;
  name_ar: string;
  name_en: string;
  description_fr: string | null;
  description_ar: string | null;
  description_en: string | null;
  sort_order: number;
  product_count: number;
  /** Present in preview mode; the database view may expose it once configured. */
  image_url?: string | null;
}

export interface DeliveryZone {
  id: string;
  name: string;
  wilaya_code: number;
  wilaya_name_fr: string;
  wilaya_name_ar: string;
  wilaya_name_en: string;
  fee_dzd: number;
  free_delivery_threshold_dzd: number | null;
  min_order_dzd: number | null;
  estimated_days_min: number | null;
  estimated_days_max: number | null;
  covers_all_communes: boolean;
  commune_ids: number[];
}

export interface Wilaya {
  code: number;
  name_fr: string;
  name_ar: string;
  name_en: string;
}

export interface Commune {
  id: number;
  wilaya_code: number;
  name_fr: string;
  name_ar: string;
  name_en: string;
}

export interface DeliveryAddress {
  id: string;
  customer_id: string;
  label: string;
  recipient_name: string;
  phone: string;
  wilaya_code: number;
  commune_id: number;
  address_line: string;
  landmark: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  sku: string;
  unit_price_dzd: number;
  quantity: number;
  line_total_dzd: number;
  regulatory_class: RegulatoryClass;
  requires_prescription: boolean;
}

export interface OrderStatusHistory {
  id: number;
  order_id: string;
  from_status: OrderStatus | null;
  to_status: OrderStatus;
  changed_by: string | null;
  changed_by_role: string;
  note: string | null;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  subtotal_dzd: number;
  delivery_fee_dzd: number;
  discount_dzd: number;
  total_dzd: number;
  currency: "DZD";
  promo_code: string | null;
  delivery_recipient: string;
  delivery_phone: string;
  wilaya_code: number;
  commune_id: number;
  commune_name: string;
  address_line: string;
  landmark: string | null;
  customer_note: string | null;
  internal_note: string | null;
  stock_fulfilled_at: string | null;
  stock_released_at: string | null;
  created_at: string;
  updated_at: string;
  confirmed_at: string | null;
  preparing_at: string | null;
  dispatched_at: string | null;
  delivered_at: string | null;
  cancelled_at: string | null;
  rejection_reason: string | null;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  imageUrl: string | null;
  quantity: number;
}

export interface PaymentRow {
  id: string;
  order_id: string;
  amount_dzd: number;
  method: PaymentMethod;
  status: PaymentRecordStatus;
  reference: string | null;
  received_at: string | null;
  reconciled_at: string | null;
  note: string | null;
  created_at: string;
}

export interface StockMovement {
  id: number;
  product_id: string;
  batch_id: string | null;
  movement_type: StockMovementType;
  physical_delta: number;
  reserved_delta: number;
  reference_type: string | null;
  reference_id: string | null;
  note: string | null;
  created_by: string | null;
  created_at: string;
}

export interface StaffListItem extends StaffMember {
  email: string | null;
  full_name: string | null;
}
