"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getViewer } from "@/lib/auth/session";
import {
  DEMO_MIN_ORDER,
  demoDeliveryZones,
  demoProductById,
  demoWilayaName
} from "@/lib/demo/catalog";
import { demoCommuneById } from "@/lib/demo/communes";
import { hasDemoSession } from "@/lib/demo/session";
import { isSupabaseConfigured } from "@/lib/env";
import { translateError } from "@/lib/i18n/errors";
import { getDictionary } from "@/lib/i18n/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { checkoutSchema } from "@/lib/validation/schemas";

export type PlaceOrderResult =
  | {
      ok: true;
      orderId: string;
      orderNumber: string;
      snapshot?: DemoOrderSnapshot;
    }
  | { ok: false; message: string };

/** Client-stored order used in preview mode (Supabase unconfigured). */
export interface DemoOrderSnapshot {
  orderId: string;
  orderNumber: string;
  createdAt: string;
  items: Array<{
    productId: string;
    name: string;
    quantity: number;
    unitPriceDzd: number;
    lineTotalDzd: number;
  }>;
  subtotalDzd: number;
  deliveryFeeDzd: number;
  totalDzd: number;
  delivery: {
    recipientName: string;
    phone: string;
    wilayaCode: number;
    wilayaName: string;
    communeName?: string;
    addressLine: string;
    landmark?: string;
  };
  customerNote?: string;
}

interface PlaceOrderInput {
  items: Array<{ product_id: string; quantity: number }>;
  addressId?: string;
  promoCode?: string;
  customerNote?: string;
  idempotencyKey: string;
  newAddress?: {
    label: string;
    recipientName: string;
    phone: string;
    wilayaCode: number;
    communeId: number;
    addressLine: string;
    landmark?: string;
    isDefault?: boolean;
  };
}

async function ensureAddress(
  customerId: string,
  input: NonNullable<PlaceOrderInput["newAddress"]>
): Promise<{ id?: string; error?: string }> {
  const supabase = await createSupabaseServerClient();

  const payload = {
    customer_id: customerId,
    label: input.label.trim(),
    recipient_name: input.recipientName.trim(),
    phone: input.phone.trim(),
    wilaya_code: input.wilayaCode,
    commune_id: input.communeId,
    address_line: input.addressLine.trim(),
    landmark: input.landmark?.trim() || null,
    is_default: Boolean(input.isDefault)
  };

  if (payload.is_default) {
    await supabase
      .from("delivery_addresses")
      .update({ is_default: false })
      .eq("customer_id", customerId)
      .eq("is_default", true);
  }

  const { data, error } = await supabase
    .from("delivery_addresses")
    .insert(payload)
    .select("id")
    .single();

  if (error || !data) return { error: "ADDRESS_NOT_FOUND" };
  return { id: data.id as string };
}

const demoOrderSchema = z.object({
  items: z
    .array(
      z.object({
        product_id: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(50)
      })
    )
    .min(1)
    .max(50),
  recipientName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(6).max(24).regex(/^[0-9+() -]+$/),
  wilayaCode: z.coerce.number().int().min(1).max(69),
  communeId: z.coerce.number().int().positive(),
  addressLine: z.string().trim().min(5).max(300),
  landmark: z.string().trim().max(200).optional(),
  customerNote: z.string().trim().max(1000).optional()
});

async function placeDemoOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const { t } = await getDictionary();

  const parsed = demoOrderSchema.safeParse({
    items: input.items,
    recipientName: input.newAddress?.recipientName,
    phone: input.newAddress?.phone,
    wilayaCode: input.newAddress?.wilayaCode,
    communeId: input.newAddress?.communeId,
    addressLine: input.newAddress?.addressLine,
    landmark: input.newAddress?.landmark,
    customerNote: input.customerNote
  });
  if (!parsed.success) return { ok: false, message: t.errors.invalid_input };

  const items: DemoOrderSnapshot["items"] = [];
  for (const line of parsed.data.items) {
    const product = demoProductById(line.product_id);
    if (!product || !product.in_stock) {
      return { ok: false, message: t.errors.product_unavailable };
    }
    items.push({
      productId: product.id,
      name: product.name_fr,
      quantity: line.quantity,
      unitPriceDzd: product.price_dzd,
      lineTotalDzd: product.price_dzd * line.quantity
    });
  }

  const subtotal = items.reduce((sum, item) => sum + item.lineTotalDzd, 0);
  if (subtotal < DEMO_MIN_ORDER) return { ok: false, message: t.errors.delivery_min_order };

  const commune = demoCommuneById(parsed.data.communeId);
  if (!commune || commune.wilaya_code !== parsed.data.wilayaCode) {
    return { ok: false, message: t.errors.invalid_input };
  }

  const zone = demoDeliveryZones().find(
    (entry) => entry.wilaya_code === parsed.data.wilayaCode
  );
  if (!zone) return { ok: false, message: t.errors.delivery_unavailable };

  const fee =
    zone.free_delivery_threshold_dzd !== null && subtotal >= zone.free_delivery_threshold_dzd
      ? 0
      : zone.fee_dzd;

  const timestamp = Date.now();
  const orderId = `demo_${timestamp}`;
  const wilaya = demoWilayaName(parsed.data.wilayaCode);

  return {
    ok: true,
    orderId,
    orderNumber: `DC-DEMO-${timestamp.toString().slice(-6)}`,
    snapshot: {
      orderId,
      orderNumber: `DC-DEMO-${timestamp.toString().slice(-6)}`,
      createdAt: new Date(timestamp).toISOString(),
      items,
      subtotalDzd: subtotal,
      deliveryFeeDzd: fee,
      totalDzd: subtotal + fee,
      delivery: {
        recipientName: parsed.data.recipientName,
        phone: parsed.data.phone,
        wilayaCode: parsed.data.wilayaCode,
        wilayaName: wilaya?.name_fr ?? String(parsed.data.wilayaCode),
        communeName: commune.name_fr,
        addressLine: parsed.data.addressLine,
        landmark: parsed.data.landmark
      },
      customerNote: parsed.data.customerNote
    }
  };
}

export async function placeOrderAction(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const { t } = await getDictionary();

  if (!isSupabaseConfigured) {
    if (await hasDemoSession()) {
      return placeDemoOrder(input);
    }
    return { ok: false, message: t.errors.checkout_unavailable };
  }

  const viewer = await getViewer();
  if (!viewer.user) {
    return { ok: false, message: t.errors.auth_required };
  }

  const parsed = checkoutSchema.safeParse({
    items: input.items,
    addressId: input.addressId,
    promoCode: input.promoCode,
    customerNote: input.customerNote,
    idempotencyKey: input.idempotencyKey
  });

  if (!parsed.success) {
    return { ok: false, message: t.errors.invalid_input };
  }

  try {
    let addressId = parsed.data.addressId;

    if (!addressId) {
      if (!input.newAddress) {
        return { ok: false, message: t.checkout.missingAddress };
      }
      const created = await ensureAddress(viewer.user.id, input.newAddress);
      if (!created.id) {
        return { ok: false, message: t.errors.address_not_found };
      }
      addressId = created.id;
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("place_order", {
      p_items: parsed.data.items,
      p_address_id: addressId,
      p_promo_code: parsed.data.promoCode ?? null,
      p_customer_note: parsed.data.customerNote ?? null,
      p_idempotency_key: parsed.data.idempotencyKey
    });

    if (error) {
      if (error.message.includes("RATE_LIMITED")) {
        return { ok: false, message: t.errors.rate_limited };
      }
      if (error.message.includes("DELIVERY_MIN_ORDER")) {
        return { ok: false, message: t.errors.delivery_min_order };
      }
      return { ok: false, message: translateError(error.message, t) };
    }

    const row = Array.isArray(data) ? data[0] : data;
    if (!row?.order_id) {
      return { ok: false, message: t.errors.generic };
    }

    revalidatePath("/account");
    revalidatePath("/account/orders");
    return {
      ok: true,
      orderId: String(row.order_id),
      orderNumber: String(row.order_number)
    };
  } catch {
    return { ok: false, message: t.errors.generic };
  }
}
