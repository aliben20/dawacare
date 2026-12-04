import { describe, expect, it } from "vitest";

import {
  addressSchema,
  brandSchema,
  cartLineSchema,
  checkoutSchema,
  courierSchema,
  deliveryZoneSchema,
  emailSchema,
  loginSchema,
  paymentSchema,
  productSchema,
  promotionSchema,
  purchaseOrderSchema,
  settingsSchema,
  signupSchema,
  stockAdjustmentSchema
} from "@/lib/validation/schemas";

const UUID = "5f0b1e58-9c1d-4a5e-9f2b-7c3d2a1b0c9d";
const OTHER_UUID = "3f2504e0-4f89-41d3-9a0c-0305e82c3301";

describe("emailSchema", () => {
  it("trims and lowercases", () => {
    expect(emailValue("  User@Example.COM ")).toBe("user@example.com");
  });

  it("rejects invalid addresses", () => {
    expect(emailSafe("not-an-email")).toBe(false);
    expect(emailSafe("a@b")).toBe(false);
    expect(emailSafe("")).toBe(false);
  });
});

function emailValue(input: string): string {
  const result = emailSchema.safeParse(input);
  return result.success ? result.data : "";
}

function emailSafe(input: string): boolean {
  return emailSchema.safeParse(input).success;
}

describe("passwordSchema", () => {
  it("requires at least 12 characters", () => {
    expect(passwordSafe("short")).toBe(false);
    expect(passwordSafe("twelvechars!")).toBe(true);
  });
});

function passwordSafe(input: string): boolean {
  return signupSchema.safeParse({
    fullName: "Test User",
    email: "user@example.com",
    password: input,
    confirmPassword: input
  }).success;
}

describe("phoneSchema (via addressSchema)", () => {
  it("accepts common formats", () => {
    expect(
      address("phone", "+213 555 12 34 56")
    ).toBe(true);
    expect(address("phone", "0555123456")).toBe(true);
  });

  it("rejects letters", () => {
    expect(address("phone", "call me")).toBe(false);
  });
});

function address(key: string, value: string): boolean {
  return addressSchema.safeParse({
    label: "Domicile",
    recipientName: "Amine Belkacem",
    [key]: value,
    wilayaCode: 16,
    communeId: 1,
    addressLine: "12 rue des Oliviers, Alger"
  }).success;
}

describe("signupSchema", () => {
  it("rejects mismatched confirmation", () => {
    const result = signupSchema.safeParse({
      fullName: "Test User",
      email: "user@example.com",
      password: "twelvechars!!",
      confirmPassword: "different!!"
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toContain("confirmPassword");
    }
  });

  it("accepts an optional valid phone", () => {
    expect(
      signupSchema.safeParse({
        fullName: "Test User",
        email: "user@example.com",
        phone: "0555123456",
        password: "twelvechars!!",
        confirmPassword: "twelvechars!!"
      }).success
    ).toBe(true);
  });
});

describe("loginSchema", () => {
  it("requires both fields", () => {
    expect(loginSchema.safeParse({ email: "user@example.com", password: "" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "user@example.com", password: "x" }).success).toBe(true);
  });
});

describe("checkoutSchema", () => {
  const validLine = { product_id: UUID, quantity: 2 };

  it("requires at least one item", () => {
    const result = checkoutSchema.safeParse({
      items: [],
      idempotencyKey: "abcd1234"
    });
    expect(result.success).toBe(false);
  });

  it("rejects quantity 0 and above 50", () => {
    expect(cartLineSchema.safeParse({ product_id: UUID, quantity: 0 }).success).toBe(false);
    expect(cartLineSchema.safeParse({ product_id: UUID, quantity: 51 }).success).toBe(false);
  });

  it("uppercases the promo code", () => {
    const result = checkoutSchema.safeParse({
      items: [validLine],
      promoCode: " remise10 ",
      idempotencyKey: "abcd1234"
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.promoCode).toBe("REMISE10");
    }
  });

  it("requires an idempotency key of at least 8 characters", () => {
    expect(
      checkoutSchema.safeParse({ items: [validLine], idempotencyKey: "short" }).success
    ).toBe(false);
  });

  it("accepts a complete payload", () => {
    expect(
      checkoutSchema.safeParse({
        items: [validLine],
        addressId: OTHER_UUID,
        promoCode: "PROMO",
        customerNote: "Appeler avant de livrer",
        idempotencyKey: "abcd1234-efgh"
      }).success
    ).toBe(true);
  });
});

describe("addressSchema wilaya/commune", () => {
  it("coerces string wilaya codes", () => {
    const result = addressSchema.safeParse({
      label: "Domicile",
      recipientName: "Amine Belkacem",
      phone: "0555123456",
      wilayaCode: "16",
      communeId: "102",
      addressLine: "12 rue des Oliviers, Alger"
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.wilayaCode).toBe(16);
      expect(result.data.communeId).toBe(102);
    }
  });

  it("rejects wilaya codes outside 1..69", () => {
    const base = {
      label: "Domicile",
      recipientName: "Amine Belkacem",
      phone: "0555123456",
      addressLine: "12 rue des Oliviers, Alger"
    };
    expect(addressSchema.safeParse({ ...base, wilayaCode: 0, communeId: 1 }).success).toBe(false);
    expect(addressSchema.safeParse({ ...base, wilayaCode: 70, communeId: 1 }).success).toBe(false);
    // 59–69 are the wilayas created by Law N° 26-06 (April 2026) and must be accepted.
    expect(addressSchema.safeParse({ ...base, wilayaCode: 59, communeId: 1 }).success).toBe(true);
  });
});

describe("productSchema", () => {
  const valid = {
    sku: "DC-0001",
    slug: "paracetamol-500",
    nameFr: "Paracétamol 500 mg",
    nameAr: "باراسيتامول 500 ملغ",
    nameEn: "Paracetamol 500 mg",
    categoryId: UUID,
    priceDzd: "350",
    regulatoryClass: "otc",
    requiresPrescription: false,
    isOnlineSellable: true,
    lowStockThreshold: "10",
    status: "active",
    isFeatured: false
  };

  it("accepts a valid product and coerces numbers", () => {
    const result = productSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.priceDzd).toBe(350);
      expect(result.data.lowStockThreshold).toBe(10);
    }
  });

  it("rejects unknown regulatory classes", () => {
    expect(productSchema.safeParse({ ...valid, regulatoryClass: "herbal" }).success).toBe(false);
  });

  it("rejects bad slugs", () => {
    expect(productSchema.safeParse({ ...valid, slug: "Paracétamol 500" }).success).toBe(false);
  });
});

describe("promotionSchema", () => {
  it("rejects percentage above 100", () => {
    const result = promotionSchema.safeParse({
      code: "BIG",
      type: "percentage",
      value: 150,
      minOrderDzd: 0,
      startsAt: "2026-01-01",
      isActive: true
    });
    expect(result.success).toBe(false);
  });

  it("accepts fixed amounts above 100", () => {
    expect(
      promotionSchema.safeParse({
        code: "FLAT500",
        type: "fixed",
        value: 500,
        minOrderDzd: 2000,
        startsAt: "2026-01-01",
        isActive: true
      }).success
    ).toBe(true);
  });

  it("normalises the code to uppercase", () => {
    const result = promotionSchema.safeParse({
      code: "remise10",
      type: "fixed",
      value: 100,
      minOrderDzd: 0,
      startsAt: "2026-01-01",
      isActive: true
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.code).toBe("REMISE10");
    }
  });
});

describe("stockAdjustmentSchema", () => {
  it("accepts a receipt with batch data", () => {
    expect(
      stockAdjustmentSchema.safeParse({
        productId: UUID,
        movementType: "receipt",
        quantity: "10",
        direction: "increase",
        batchNumber: "LOT-2026-04",
        expiryDate: "2027-06-30",
        supplierId: OTHER_UUID
      }).success
    ).toBe(true);
  });

  it("rejects zero or negative quantities", () => {
    expect(
      stockAdjustmentSchema.safeParse({
        productId: UUID,
        movementType: "adjustment",
        quantity: 0,
        direction: "increase"
      }).success
    ).toBe(false);
  });

  it("restricts movement types", () => {
    expect(
      stockAdjustmentSchema.safeParse({
        productId: UUID,
        movementType: "theft",
        quantity: 1,
        direction: "decrease"
      }).success
    ).toBe(false);
  });
});

describe("paymentSchema", () => {
  it("requires a positive amount", () => {
    expect(
      paymentSchema.safeParse({
        orderId: UUID,
        amountDzd: 0,
        method: "cash_on_delivery"
      }).success
    ).toBe(false);
    expect(
      paymentSchema.safeParse({
        orderId: UUID,
        amountDzd: "2500",
        method: "bank_transfer",
        reference: "VIR-2026-001"
      }).success
    ).toBe(true);
  });

  it("restricts methods", () => {
    expect(
      paymentSchema.safeParse({ orderId: UUID, amountDzd: 100, method: "crypto" }).success
    ).toBe(false);
  });
});

describe("purchaseOrderSchema", () => {
  it("requires at least one line", () => {
    expect(purchaseOrderSchema.safeParse({ supplierId: UUID, lines: [] }).success).toBe(false);
  });

  it("accepts a full purchase order", () => {
    expect(
      purchaseOrderSchema.safeParse({
        supplierId: UUID,
        expectedAt: "2026-12-15",
        notes: "Livraison matin",
        lines: [{ productId: OTHER_UUID, quantity: 20, unitCostDzd: "125.5" }]
      }).success
    ).toBe(true);
  });
});

describe("courierSchema", () => {
  it("requires https tracking URL templates", () => {
    expect(
      courierSchema.safeParse({
        name: "ZR Express",
        trackingUrlTemplate: "http://example.com/track?id={id}",
        isActive: true
      }).success
    ).toBe(false);
    expect(
      courierSchema.safeParse({
        name: "ZR Express",
        trackingUrlTemplate: "https://zrexpress.dz/track?id={id}",
        isActive: true
      }).success
    ).toBe(true);
  });
});

describe("deliveryZoneSchema", () => {
  it("accepts a zone with fees", () => {
    const result = deliveryZoneSchema.safeParse({
      name: "Alger centre",
      wilayaCode: "16",
      feeDzd: "400",
      minOrderDzd: "2000",
      coversAllCommunes: true,
      isActive: true
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.feeDzd).toBe(400);
    }
  });
});

describe("settingsSchema", () => {
  it("strips non-digit characters from the WhatsApp number", () => {
    const result = settingsSchema.safeParse({
      storeName: "DAWACARE",
      whatsapp: "+213 555 12 34 56"
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.whatsapp).toBe("213555123456");
    }
  });

  it("requires a store name", () => {
    expect(settingsSchema.safeParse({ storeName: "  " }).success).toBe(false);
  });
});

describe("brandSchema", () => {
  it("validates slug format", () => {
    expect(brandSchema.safeParse({ name: "Vichy", slug: "Vichy", isActive: true }).success).toBe(
      false
    );
    expect(brandSchema.safeParse({ name: "Vichy", slug: "vichy", isActive: true }).success).toBe(
      true
    );
  });
});
