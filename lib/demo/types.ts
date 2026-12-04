import type {
  DeliveryZone,
  StorefrontCategory,
  StorefrontProduct,
  Wilaya
} from "@/lib/types";

export type { DeliveryZone, StorefrontCategory, StorefrontProduct, Wilaya };

export interface PublicSettingsLike {
  storeName: string;
  whatsapp: string;
  supportEmail: string;
  supportPhone: string;
  announcements: Record<"fr" | "ar" | "en", string>;
}
