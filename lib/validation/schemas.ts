import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(5, "Adresse e-mail requise.")
  .max(254, "Adresse e-mail trop longue.")
  .email("Adresse e-mail invalide.")
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(12, "Le mot de passe doit contenir au moins 12 caractères.")
  .max(128, "Le mot de passe est trop long.");

export const phoneSchema = z
  .string()
  .trim()
  .min(6, "Numéro de téléphone requis.")
  .max(24, "Numéro de téléphone trop long.")
  .regex(/^[0-9+() -]+$/, "Numéro de téléphone invalide.");

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Identifiant requis.")
  .max(80, "Identifiant trop long.")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Utilisez des minuscules, chiffres et tirets.");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Mot de passe requis.").max(128)
});

export const signupSchema = z
  .object({
    fullName: z.string().trim().min(2, "Nom complet requis.").max(120),
    email: emailSchema,
    phone: z
      .string()
      .trim()
      .optional()
      .transform((value) => (value ? value : undefined))
      .pipe(phoneSchema.optional()),
    password: passwordSchema,
    confirmPassword: z.string()
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"]
  });

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string()
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"]
  });

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Nom complet requis.").max(120),
  phone: z
    .string()
    .trim()
    .max(24)
    .optional()
    .transform((value) => (value ? value : undefined))
    .pipe(phoneSchema.optional())
});

export const addressSchema = z.object({
  label: z.string().trim().min(1, "Libellé requis.").max(50),
  recipientName: z.string().trim().min(2, "Nom du destinataire requis.").max(120),
  phone: phoneSchema,
  wilayaCode: z.coerce
    .number()
    .int()
    .min(1, "Wilaya requise.")
    .max(69, "Wilaya invalide."),
  communeId: z.coerce.number().int().positive("Commune requise."),
  addressLine: z.string().trim().min(5, "Adresse trop courte.").max(300),
  landmark: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((value) => (value ? value : undefined)),
  isDefault: z.boolean().optional().default(false)
});

export const cartLineSchema = z.object({
  product_id: z.string().uuid("Produit invalide."),
  quantity: z.coerce.number().int().min(1, "Quantité invalide.").max(50)
});

export const checkoutSchema = z.object({
  items: z.array(cartLineSchema).min(1, "Votre panier est vide.").max(50),
  addressId: z.string().uuid().optional(),
  address: addressSchema.optional(),
  promoCode: z
    .string()
    .trim()
    .max(40)
    .optional()
    .transform((value) => (value ? value.toUpperCase() : undefined)),
  customerNote: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .transform((value) => (value ? value : undefined)),
  idempotencyKey: z.string().trim().min(8).max(100)
});

export const productSchema = z.object({
  sku: z.string().trim().min(2).max(64),
  slug: slugSchema,
  nameFr: z.string().trim().min(1).max(180),
  nameAr: z.string().trim().min(1).max(180),
  nameEn: z.string().trim().min(1).max(180),
  shortDescriptionFr: z.string().trim().max(500).optional(),
  shortDescriptionAr: z.string().trim().max(500).optional(),
  shortDescriptionEn: z.string().trim().max(500).optional(),
  descriptionFr: z.string().trim().max(5000).optional(),
  descriptionAr: z.string().trim().max(5000).optional(),
  descriptionEn: z.string().trim().max(5000).optional(),
  categoryId: z.string().uuid("Catégorie requise."),
  brandId: z.string().uuid().optional(),
  priceDzd: z.coerce.number().min(0).max(10_000_000),
  costDzd: z.coerce.number().min(0).max(10_000_000).optional(),
  regulatoryClass: z.enum([
    "otc",
    "parapharmacy",
    "medical_device",
    "supplement",
    "prescription",
    "controlled"
  ]),
  requiresPrescription: z.boolean(),
  isOnlineSellable: z.boolean(),
  lowStockThreshold: z.coerce.number().int().min(0).max(100000),
  status: z.enum(["draft", "active", "archived"]),
  isFeatured: z.boolean()
});

export const categorySchema = z.object({
  slug: slugSchema,
  nameFr: z.string().trim().min(1).max(120),
  nameAr: z.string().trim().min(1).max(120),
  nameEn: z.string().trim().min(1).max(120),
  descriptionFr: z.string().trim().max(1000).optional(),
  descriptionAr: z.string().trim().max(1000).optional(),
  descriptionEn: z.string().trim().max(1000).optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999),
  isActive: z.boolean()
});

export const brandSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: slugSchema,
  isActive: z.boolean()
});

export const supplierSchema = z.object({
  name: z.string().trim().min(1).max(160),
  contactName: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(24).optional(),
  email: z
    .string()
    .trim()
    .max(254)
    .optional()
    .transform((value) => (value ? value : undefined))
    .pipe(z.string().email().optional()),
  address: z.string().trim().max(500).optional(),
  notes: z.string().trim().max(1000).optional(),
  isActive: z.boolean()
});

export const deliveryZoneSchema = z.object({
  name: z.string().trim().min(1).max(120),
  wilayaCode: z.coerce.number().int().min(1).max(69),
  feeDzd: z.coerce.number().min(0).max(100000),
  freeThresholdDzd: z.coerce.number().min(0).max(10_000_000).optional(),
  minOrderDzd: z.coerce.number().min(0).max(10_000_000).optional(),
  estimatedDaysMin: z.coerce.number().int().min(0).max(60).optional(),
  estimatedDaysMax: z.coerce.number().int().min(0).max(60).optional(),
  coversAllCommunes: z.boolean(),
  communeIds: z.array(z.coerce.number().int().positive()).max(2000).optional(),
  isActive: z.boolean()
});

export const courierSchema = z.object({
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().max(24).optional(),
  trackingUrlTemplate: z
    .string()
    .trim()
    .max(500)
    .optional()
    .refine(
      (value) => !value || value.startsWith("https://"),
      "Le modèle de suivi doit commencer par https://"
    ),
  isActive: z.boolean()
});

export const promotionSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .min(3)
      .max(40)
      .regex(/^[A-Z0-9_-]+$/, "Code invalide."),
    description: z.string().trim().max(500).optional(),
    type: z.enum(["percentage", "fixed"]),
    value: z.coerce.number().positive().max(10_000_000),
    minOrderDzd: z.coerce.number().min(0).max(10_000_000),
    startsAt: z.string().trim().min(1),
    endsAt: z.string().trim().optional(),
    usageLimit: z.coerce.number().int().positive().max(1_000_000).optional(),
    isActive: z.boolean()
  })
  .refine((data) => data.type !== "percentage" || data.value <= 100, {
    message: "Une remise en pourcentage ne peut pas dépasser 100.",
    path: ["value"]
  });

export const stockAdjustmentSchema = z.object({
  productId: z.string().uuid(),
  movementType: z.enum(["receipt", "adjustment", "damage", "return", "transfer"]),
  quantity: z.coerce.number().int().min(1).max(100000),
  direction: z.enum(["increase", "decrease"]),
  batchId: z.string().uuid().optional(),
  batchNumber: z.string().trim().max(80).optional(),
  expiryDate: z.string().trim().max(10).optional(),
  supplierId: z.string().uuid().optional(),
  note: z.string().trim().max(500).optional()
});

export const paymentSchema = z.object({
  orderId: z.string().uuid(),
  amountDzd: z.coerce.number().positive(),
  method: z.enum(["cash_on_delivery", "bank_transfer", "card", "other"]),
  reference: z.string().trim().max(120).optional(),
  note: z.string().trim().max(500).optional()
});

export const shipmentSchema = z.object({
  orderId: z.string().uuid(),
  courierId: z.string().uuid().optional(),
  trackingNumber: z.string().trim().max(120).optional(),
  status: z.enum(["pending", "dispatched", "in_transit", "delivered", "failed", "returned"]),
  feeDzd: z.coerce.number().min(0).max(100000).optional(),
  notes: z.string().trim().max(500).optional()
});

export const settingsSchema = z.object({
  storeName: z.string().trim().min(1).max(120),
  whatsapp: z
    .string()
    .trim()
    .max(20)
    .optional()
    .transform((value) => (value ? value.replace(/[^0-9]/g, "") : undefined)),
  supportEmail: z
    .string()
    .trim()
    .max(254)
    .optional()
    .transform((value) => (value ? value : undefined))
    .pipe(z.string().email().optional()),
  supportPhone: z.string().trim().max(24).optional(),
  announcementFr: z.string().trim().max(300).optional(),
  announcementAr: z.string().trim().max(300).optional(),
  announcementEn: z.string().trim().max(300).optional()
});

export const staffRoleSchema = z.enum([
  "owner",
  "admin",
  "pharmacist",
  "operations",
  "support"
]);

export const purchaseOrderLineSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.coerce.number().int().positive().max(100000),
  unitCostDzd: z.coerce.number().min(0).max(10_000_000)
});

export const purchaseOrderSchema = z.object({
  supplierId: z.string().uuid(),
  expectedAt: z.string().trim().max(10).optional(),
  notes: z.string().trim().max(1000).optional(),
  lines: z.array(purchaseOrderLineSchema).min(1).max(100)
});
