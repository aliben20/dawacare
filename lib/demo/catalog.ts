// DAWACARE preview catalogue.
//
// Used ONLY when Supabase is not configured (local preview / before setup).
// When Supabase is configured the storefront reads real data from the database
// and this file is never consulted. All identifiers are stable, deterministic
// UUIDs so cart contents survive a dev-server restart.

import type {
  DeliveryZone,
  PublicSettingsLike,
  StorefrontCategory,
  StorefrontProduct,
  Wilaya
} from "@/lib/demo/types";
import { isNewArrival } from "@/lib/storefront/new-arrivals";

const DEMO_WHATSAPP = "213000000000"; // intentionally invalid — configured in production settings

export const DEMO_FREE_THRESHOLD = 5000;
export const DEMO_MIN_ORDER = 1000;

// ---------------------------------------------------------------------------
// Wilayas — official list (69 wilayas since Law N° 26-06 of April 2026;
// 58 before November 2025). Names match the database seed.
// ---------------------------------------------------------------------------

export const DEMO_WILAYAS: Wilaya[] = (
  [
    [1, "Adrar", "أدرار", "Adrar"],
  [2, "Chlef", "الشلف", "Chlef"],
  [3, "Laghouat", "الأغواط", "Laghouat"],
  [4, "Oum El Bouaghi", "أم البواقي", "Oum El Bouaghi"],
  [5, "Batna", "باتنة", "Batna"],
  [6, "Béjaïa", "بجاية", "Béjaïa"],
  [7, "Biskra", "بسكرة", "Biskra"],
  [8, "Béchar", "بشار", "Béchar"],
  [9, "Blida", "البليدة", "Blida"],
  [10, "Bouira", "البويرة", "Bouira"],
  [11, "Tamanrasset", "تمنراست", "Tamanrasset"],
  [12, "Tébessa", "تبسة", "Tébessa"],
  [13, "Tlemcen", "تلمسان", "Tlemcen"],
  [14, "Tiaret", "تيارت", "Tiaret"],
  [15, "Tizi Ouzou", "تيزي وزو", "Tizi Ouzou"],
  [16, "Alger", "الجزائر", "Algiers"],
  [17, "Djelfa", "الجلفة", "Djelfa"],
  [18, "Jijel", "جيجل", "Jijel"],
  [19, "Sétif", "سطيف", "Sétif"],
  [20, "Saïda", "سعيدة", "Saïda"],
  [21, "Skikda", "سكيكدة", "Skikda"],
  [22, "Sidi Bel Abbès", "سيدي بلعباس", "Sidi Bel Abbès"],
  [23, "Annaba", "عنابة", "Annaba"],
  [24, "Guelma", "قالمة", "Guelma"],
  [25, "Constantine", "قسنطينة", "Constantine"],
  [26, "Médéa", "المدية", "Médéa"],
  [27, "Mostaganem", "مستغانم", "Mostaganem"],
  [28, "M'Sila", "المسيلة", "M'Sila"],
  [29, "Mascara", "معسكر", "Mascara"],
  [30, "Ouargla", "ورقلة", "Ouargla"],
  [31, "Oran", "وهران", "Oran"],
  [32, "El Bayadh", "البيض", "El Bayadh"],
  [33, "Illizi", "إليزي", "Illizi"],
  [34, "Bordj Bou Arréridj", "برج بوعريريج", "Bordj Bou Arréridj"],
  [35, "Boumerdès", "بومرداس", "Boumerdès"],
  [36, "El Tarf", "الطارف", "El Tarf"],
  [37, "Tindouf", "تندوف", "Tindouf"],
  [38, "Tissemsilt", "تيسمسيلت", "Tissemsilt"],
  [39, "El Oued", "الوادي", "El Oued"],
  [40, "Khenchela", "خنشلة", "Khenchela"],
  [41, "Souk Ahras", "سوق أهراس", "Souk Ahras"],
  [42, "Tipaza", "تيبازة", "Tipaza"],
  [43, "Mila", "ميلة", "Mila"],
  [44, "Aïn Defla", "عين الدفلى", "Aïn Defla"],
  [45, "Naâma", "النعامة", "Naâma"],
  [46, "Aïn Témouchent", "عين تموشنت", "Aïn Témouchent"],
  [47, "Ghardaïa", "غرداية", "Ghardaïa"],
  [48, "Relizane", "غليزان", "Relizane"],
  [49, "Timimoun", "تيميمون", "Timimoun"],
  [50, "Bordj Badji Mokhtar", "برج باجي مختار", "Bordj Badji Mokhtar"],
  [51, "Ouled Djellal", "أولاد جلال", "Ouled Djellal"],
  [52, "Béni Abbès", "بني عباس", "Béni Abbès"],
  [53, "In Salah", "عين صالح", "In Salah"],
  [54, "In Guezzam", "عين قزام", "In Guezzam"],
  [55, "Touggourt", "تقرت", "Touggourt"],
  [56, "Djanet", "جانت", "Djanet"],
  [57, "El M'Ghair", "المغير", "El M'Ghair"],
  [58, "El Meniaa", "المنيعة", "El Meniaa"],
  [59, "Aflou", "آفلو", "Aflou"],
  [60, "Barika", "بريكة", "Barika"],
  [61, "El Kantara", "القنطرة", "El Kantara"],
  [62, "Bir El Ater", "بئر العاتر", "Bir El Ater"],
  [63, "El Aricha", "العريشة", "El Aricha"],
  [64, "Ksar Chellala", "قصر الشلالة", "Ksar Chellala"],
  [65, "Aïn Oussera", "عين وسارة", "Aïn Oussera"],
  [66, "Messaad", "مسعد", "Messaad"],
  [67, "Ksar El Boukhari", "قصر البخاري", "Ksar El Boukhari"],
  [68, "Bousaâda", "بوسعادة", "Bousaâda"],
  [69, "El Abiodh Sidi Cheikh", "الأبيض سيدي الشيخ", "El Abiodh Sidi Cheikh"]
] as Array<[number, string, string, string]>).map(([code, nameFr, nameAr, nameEn]) => ({
  code,
  name_fr: nameFr,
  name_ar: nameAr,
  name_en: nameEn
}));

export function demoWilayaName(code: number): Wilaya | undefined {
  return DEMO_WILAYAS.find((wilaya) => wilaya.code === code);
}

// ---------------------------------------------------------------------------
// Delivery zones — indicative preview bands, replaced by real configured
// zones (delivery_zones table) in production.
// ---------------------------------------------------------------------------

const ALGER_REGION = new Set([9, 16, 35, 42]);
const DEEP_SOUTH = new Set([1, 8, 11, 33, 37, 50, 53, 54, 56]);

export function demoZoneForWilaya(code: number): { fee: number; daysMin: number; daysMax: number } {
  if (ALGER_REGION.has(code)) return { fee: 400, daysMin: 1, daysMax: 2 };
  if (DEEP_SOUTH.has(code)) return { fee: 900, daysMin: 4, daysMax: 7 };
  return { fee: 600, daysMin: 2, daysMax: 4 };
}

export function demoDeliveryZones(): DeliveryZone[] {
  return DEMO_WILAYAS.map((wilaya) => {
    const band = demoZoneForWilaya(wilaya.code);
    return {
      id: `demo-zone-${wilaya.code}`,
      name: wilaya.name_fr,
      wilaya_code: wilaya.code,
      wilaya_name_fr: wilaya.name_fr,
      wilaya_name_ar: wilaya.name_ar,
      wilaya_name_en: wilaya.name_en,
      fee_dzd: band.fee,
      free_delivery_threshold_dzd: DEMO_FREE_THRESHOLD,
      min_order_dzd: DEMO_MIN_ORDER,
      estimated_days_min: band.daysMin,
      estimated_days_max: band.daysMax,
      covers_all_communes: true,
      commune_ids: []
    };
  });
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export const DEMO_CATEGORIES: StorefrontCategory[] = [
  {
    id: "c0000000-0000-4000-8000-000000000001",
    slug: "medicaments",
    name_fr: "Médicaments",
    name_ar: "الأدوية",
    name_en: "Medicines",
    description_fr: "Médicaments sans ordonnance, autorisés à la vente en ligne.",
    description_ar: "أدوية بدون وصفة طبية، مسموح ببيعها عبر الإنترنت.",
    description_en: "Over-the-counter medicines approved for online sale.",
    sort_order: 1,
    product_count: 4,
    image_url: "/images/categories/medicaments.jpg"
  },
  {
    id: "c0000000-0000-4000-8000-000000000002",
    slug: "soins-visage",
    name_fr: "Soins & parapharmacie",
    name_ar: "العناية والبارافارماسي",
    name_en: "Skincare & parapharmacy",
    description_fr: "Soins du visage et du corps, crèmes et solaires.",
    description_ar: "العناية بالوجه والجسم، الكريمات وواقيات الشمس.",
    description_en: "Face and body care, creams and sun protection.",
    sort_order: 2,
    product_count: 5,
    image_url: "/images/categories/soins-visage.jpg"
  },
  {
    id: "c0000000-0000-4000-8000-000000000003",
    slug: "complements",
    name_fr: "Compléments alimentaires",
    name_ar: "المكملات الغذائية",
    name_en: "Food supplements",
    description_fr: "Vitamines et minéraux pour soutenir votre quotidien.",
    description_ar: "فيتامينات ومعادن لدعم صحتك اليومية.",
    description_en: "Vitamins and minerals for everyday support.",
    sort_order: 3,
    product_count: 5,
    image_url: "/images/categories/complements.jpg"
  },
  {
    id: "c0000000-0000-4000-8000-000000000004",
    slug: "bebe-maman",
    name_fr: "Bébé & maman",
    name_ar: "الطفل والأم",
    name_en: "Baby & mother",
    description_fr: "Les essentiels doux pour les tout-petits et les mamans.",
    description_ar: "أساسيات لطيفة للصغار والأمهات.",
    description_en: "Gentle essentials for little ones and mothers.",
    sort_order: 4,
    product_count: 2,
    image_url: "/images/categories/bebe-maman.jpg"
  },
  {
    id: "c0000000-0000-4000-8000-000000000005",
    slug: "materiel-medical",
    name_fr: "Matériel médical",
    name_ar: "المعدات الطبية",
    name_en: "Medical devices",
    description_fr: "Appareils et accessoires approuvés pour un usage familial.",
    description_ar: "أجهزة وملحقات معتمدة للاستخدام المنزلي.",
    description_en: "Approved devices and accessories for home use.",
    sort_order: 5,
    product_count: 4,
    image_url: "/images/categories/materiel-medical.jpg"
  },
  {
    id: "c0000000-0000-4000-8000-000000000006",
    slug: "hygiene",
    name_fr: "Hygiène & premiers soins",
    name_ar: "النظافة والإسعافات الأولية",
    name_en: "Hygiene & first aid",
    description_fr: "Gels, pansements et essentiels d'hygiène quotidienne.",
    description_ar: "جل، ضمادات وأساسيات النظافة اليومية.",
    description_en: "Gels, dressings and everyday hygiene essentials.",
    sort_order: 6,
    product_count: 6,
    image_url: "/images/categories/hygiene.jpg"
  }
];

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

const CREATED = "2026-01-15T09:00:00.000Z";
const NEW_ARRIVAL_COUNT = 8;

/**
 * Preview mode needs recent dates so the "newest" sort and the "Nouveau"
 * badge have something to show. The last NEW_ARRIVAL_COUNT seeds get
 * staggered dates inside the new-arrival window; the rest keep CREATED.
 */
function demoCreatedAt(index: number): string {
  const daysAgo = SEEDS.length - index;
  if (daysAgo > NEW_ARRIVAL_COUNT) return CREATED;
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
}

interface DemoProductSeed {
  id: string;
  slug: string;
  nameFr: string;
  nameAr: string;
  nameEn: string;
  shortFr: string;
  shortAr: string;
  shortEn: string;
  price: number;
  regulatory: StorefrontProduct["regulatory_class"];
  categorySlug: string;
  featured?: boolean;
  inStock?: boolean;
  image: string;
}

const SEEDS: DemoProductSeed[] = [
  {
    id: "p0000000-0000-4000-8000-000000000001",
    slug: "paracetamol-500",
    nameFr: "Paracétamol 500 mg — boîte de 16 comprimés",
    nameAr: "باراسيتامول 500 ملغ — علبة 16 فارة",
    nameEn: "Paracetamol 500 mg — 16 tablets",
    shortFr: "Antalgique et antipyrétique de référence, sans ordonnance.",
    shortAr: "مسكّن وخافض للحرارة، بدون وصفة طبية.",
    shortEn: "Reference painkiller and fever reducer, no prescription.",
    price: 180,
    regulatory: "otc",
    categorySlug: "medicaments",
    featured: true,
    image: "/images/products/paracetamol-500.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000002",
    slug: "vitamine-c-1000",
    nameFr: "Vitamine C 1000 mg — 20 comprimés effervescents",
    nameAr: "فيتامين سي 1000 ملغ — 20 فوار",
    nameEn: "Vitamin C 1000 mg — 20 effervescent tablets",
    shortFr: "Soutien du système immunitaire, goût orange.",
    shortAr: "دعم المناعة، بطعم البرتقال.",
    shortEn: "Immune support, orange flavour.",
    price: 450,
    regulatory: "supplement",
    categorySlug: "complements",
    featured: true,
    image: "/images/products/vitamine-c.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000003",
    slug: "sirop-toux-miel",
    nameFr: "Sirop toux sèche au miel — 125 ml",
    nameAr: "شراب السعال الجاف بالعسل — 125 مل",
    nameEn: "Dry cough honey syrup — 125 ml",
    shortFr: "Apaise la gorge irritée, à base de miel et plantes.",
    shortAr: "يهدئ الحلق المهيج، بالعسل والأعشاب.",
    shortEn: "Soothes an irritated throat, honey and plant based.",
    price: 520,
    regulatory: "otc",
    categorySlug: "medicaments",
    image: "/images/products/sirop-toux.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000004",
    slug: "serum-physiologique",
    nameFr: "Sérum physiologique — 20 unidoses de 5 ml",
    nameAr: "محلول ملحي معقم — 20 علبة أحادية 5 مل",
    nameEn: "Saline solution — 20 single-dose 5 ml units",
    shortFr: "Lavage nasal et oculaire, dès la naissance.",
    shortAr: "لغسل الأنف والعين، من الولادة.",
    shortEn: "Nasal and eye rinsing, from birth.",
    price: 260,
    regulatory: "medical_device",
    categorySlug: "bebe-maman",
    featured: true,
    image: "/images/products/serum-physiologique.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000005",
    slug: "creme-hydratante",
    nameFr: "Crème hydratante corps — 250 ml",
    nameAr: "كريم مرطب للجسم — 250 مل",
    nameEn: "Moisturising body cream — 250 ml",
    shortFr: "Nourrit les peaux sèches, absorption rapide.",
    shortAr: "يغذي البشرة الجافة، امتصاص سريع.",
    shortEn: "Nourishes dry skin, fast absorbing.",
    price: 690,
    regulatory: "parapharmacy",
    categorySlug: "soins-visage",
    featured: true,
    image: "/images/products/creme-hydratante.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000006",
    slug: "lait-solaire-spf50",
    nameFr: "Lait solaire SPF 50+ — 200 ml",
    nameAr: "حليب واقٍ من الشمس SPF 50+ — 200 مل",
    nameEn: "Sunscreen milk SPF 50+ — 200 ml",
    shortFr: "Très haute protection UVA/UVB, visage et corps.",
    shortAr: "حماية عالية جدًا من UVA/UVB، للوجه والجسم.",
    shortEn: "Very high UVA/UVB protection, face and body.",
    price: 1450,
    regulatory: "parapharmacy",
    categorySlug: "soins-visage",
    image: "/images/products/protection-solaire.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000007",
    slug: "thermometre-digital",
    nameFr: "Thermomètre digital souple",
    nameAr: "مقياس حرارة رقمي مرن",
    nameEn: "Flexible digital thermometer",
    shortFr: "Mesure rapide en 10 secondes, écran rétroéclairé.",
    shortAr: "قياس سريع في 10 ثوانٍ، شاشة مضيئة.",
    shortEn: "Fast 10-second reading, backlit display.",
    price: 590,
    regulatory: "medical_device",
    categorySlug: "materiel-medical",
    featured: true,
    image: "/images/products/thermometre.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000008",
    slug: "tensiomometre-bras",
    nameFr: "Tensiomètre électronique à bras",
    nameAr: "جهاز قياس ضغط الدم الإلكتروني",
    nameEn: "Upper-arm blood pressure monitor",
    shortFr: "Mesure automatique avec mémoire des dernières valeurs.",
    shortAr: "قياس تلقائي مع ذاكرة للقراءات الأخيرة.",
    shortEn: "Automatic measurement with reading memory.",
    price: 4200,
    regulatory: "medical_device",
    categorySlug: "materiel-medical",
    inStock: false,
    image: "/images/products/tensiomometre.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000009",
    slug: "baume-levres",
    nameFr: "Baume à lèvres réparateur — 4 g",
    nameAr: "بلسم شفاه مرمم — 4 غ",
    nameEn: "Repairing lip balm — 4 g",
    shortFr: "Répare les lèvres gercées, sans parfum.",
    shortAr: "يرمم الشفاه المتشققة، بدون عطر.",
    shortEn: "Repairs chapped lips, fragrance free.",
    price: 220,
    regulatory: "parapharmacy",
    categorySlug: "soins-visage",
    image: "/images/products/baume-levres.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-00000000000a",
    slug: "gel-hydroalcoolique",
    nameFr: "Gel hydroalcoolique 70° — 100 ml",
    nameAr: "جل معقم كحولي 70° — 100 مل",
    nameEn: "Alcohol hand gel 70% — 100 ml",
    shortFr: "Désinfection rapide des mains, format de poche.",
    shortAr: "تعقيم سريع للأيدي، بحجم الجيب.",
    shortEn: "Fast hand disinfection, pocket size.",
    price: 150,
    regulatory: "parapharmacy",
    categorySlug: "hygiene",
    image: "/images/products/gel-hydroalcoolique.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-00000000000b",
    slug: "fer-vitamine-b12",
    nameFr: "Fer + Vitamine B12 — 60 comprimés",
    nameAr: "حديد + فيتامين ب12 — 60 فارة",
    nameEn: "Iron + Vitamin B12 — 60 tablets",
    shortFr: "Contribue à réduire la fatigue, cure d'un mois.",
    shortAr: "يساهم في تقليل التعب، لعلاج شهر.",
    shortEn: "Helps reduce fatigue, one-month course.",
    price: 980,
    regulatory: "supplement",
    categorySlug: "complements",
    image: "/images/products/completes-fer.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-00000000000c",
    slug: "pansements-adhesifs",
    nameFr: "Pansements adhésifs — boîte de 20",
    nameAr: "لصقات جروح لاصقة — علبة 20",
    nameEn: "Adhesive plasters — box of 20",
    shortFr: "Protection des petites plaies, hypoallergénique.",
    shortAr: "حماية الجروح الصغيرة، مضاد للحساسية.",
    shortEn: "Protects small wounds, hypoallergenic.",
    price: 190,
    regulatory: "medical_device",
    categorySlug: "hygiene",
    image: "/images/products/bandelettes.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-00000000000d",
    slug: "pastilles-gorge",
    nameFr: "Pastilles pour la gorge au miel — boîte de 24",
    nameAr: "أقراص الحلق بالعسل — علبة 24",
    nameEn: "Honey throat lozenges — box of 24",
    shortFr: "Adoucit la gorge irritée, format nomade.",
    shortAr: "تلطّف الحلق المهيّج، بحجم عملي.",
    shortEn: "Soothes an irritated throat, pocket format.",
    price: 320,
    regulatory: "otc",
    categorySlug: "medicaments",
    image: "/images/products/pastilles-gorge.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-00000000000e",
    slug: "spray-nasal",
    nameFr: "Spray nasal à l'eau de mer — 100 ml",
    nameAr: "بخاخ أنفي بماء البحر — 100 مل",
    nameEn: "Seawater nasal spray — 100 ml",
    shortFr: "Lavage nasal quotidien, sans conservateur.",
    shortAr: "غسل أنفي يومي، بدون مواد حافظة.",
    shortEn: "Daily nasal rinse, preservative free.",
    price: 380,
    regulatory: "medical_device",
    categorySlug: "medicaments",
    image: "/images/products/spray-nasal.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-00000000000f",
    slug: "gel-nettoyant",
    nameFr: "Gel nettoyant doux visage — 200 ml",
    nameAr: "جل تنظيف لطيف للوجه — 200 مل",
    nameEn: "Gentle facial cleansing gel — 200 ml",
    shortFr: "Élimine les impuretés sans dessécher la peau.",
    shortAr: "يزيل الشوائب دون تجفيف البشرة.",
    shortEn: "Removes impurities without drying the skin.",
    price: 890,
    regulatory: "parapharmacy",
    categorySlug: "soins-visage",
    featured: true,
    image: "/images/products/gel-nettoyant.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000010",
    slug: "huile-argan",
    nameFr: "Huile d'argan pure — 30 ml",
    nameAr: "زيت الأركان النقي — 30 مل",
    nameEn: "Pure argan oil — 30 ml",
    shortFr: "Nourrit la peau et les cheveux, pressée à froid.",
    shortAr: "يغذي البشرة والشعر، معصور على البارد.",
    shortEn: "Nourishes skin and hair, cold pressed.",
    price: 1200,
    regulatory: "parapharmacy",
    categorySlug: "soins-visage",
    image: "/images/products/huile-argan.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000011",
    slug: "magnesium-b6",
    nameFr: "Magnésium + Vitamine B6 — 60 gélules",
    nameAr: "مغنيسيوم + فيتامين ب6 — 60 كبسولة",
    nameEn: "Magnesium + Vitamin B6 — 60 capsules",
    shortFr: "Contribue à réduire la fatigue et les crampes.",
    shortAr: "يساهم في تقليل التعب والتشنجات.",
    shortEn: "Helps reduce tiredness and cramps.",
    price: 1450,
    regulatory: "supplement",
    categorySlug: "complements",
    featured: true,
    image: "/images/products/magnesium-b6.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000012",
    slug: "omega-3",
    nameFr: "Oméga 3 — 60 capsules",
    nameAr: "أوميغا 3 — 60 كبسولة",
    nameEn: "Omega 3 — 60 capsules",
    shortFr: "Acides gras essentiels EPA et DHA.",
    shortAr: "أحماض دهنية أساسية EPA وDHA.",
    shortEn: "Essential fatty acids EPA and DHA.",
    price: 1650,
    regulatory: "supplement",
    categorySlug: "complements",
    featured: true,
    image: "/images/products/omega-3.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000013",
    slug: "multivitamines",
    nameFr: "Multivitamines adulte — 30 comprimés",
    nameAr: "فيتامينات متعددة للبالغين — 30 فارة",
    nameEn: "Adult multivitamins — 30 tablets",
    shortFr: "Apport quotidien en vitamines et minéraux.",
    shortAr: "تزويد يومي بالفيتامينات والمعادن.",
    shortEn: "Daily supply of vitamins and minerals.",
    price: 1100,
    regulatory: "supplement",
    categorySlug: "complements",
    image: "/images/products/multivitamines.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000014",
    slug: "lait-toilette-bebe",
    nameFr: "Lait de toilette bébé — 500 ml",
    nameAr: "حليب تنظيف للرضع — 500 مل",
    nameEn: "Baby cleansing milk — 500 ml",
    shortFr: "Nettoie délicatement la peau fragile des bébés.",
    shortAr: "ينظف بلطف بشرة الرضّع الحساسة.",
    shortEn: "Gently cleanses babies' delicate skin.",
    price: 720,
    regulatory: "parapharmacy",
    categorySlug: "bebe-maman",
    featured: true,
    image: "/images/products/lait-toilette-bebe.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000015",
    slug: "masques-chirurgicaux",
    nameFr: "Masques chirurgicaux — boîte de 50",
    nameAr: "كمامات جراحية — علبة 50",
    nameEn: "Surgical masks — box of 50",
    shortFr: "Filtration 3 plis, attaches auriculaires souples.",
    shortAr: "ترشيح ثلاثي الطبقات، أربطة أذن مرنة.",
    shortEn: "Three-ply filtration, soft ear loops.",
    price: 250,
    regulatory: "medical_device",
    categorySlug: "hygiene",
    image: "/images/products/masques-chirurgicaux.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000016",
    slug: "compresses-steriles",
    nameFr: "Compresses stériles — 10 × 10 cm, boîte de 20",
    nameAr: "ضمادات معقمة — 10 × 10 سم، علبة 20",
    nameEn: "Sterile gauze swabs — 10 x 10 cm, box of 20",
    shortFr: "Pansement des plaies, usage unique.",
    shortAr: "لتضميد الجروح، للاستعمال مرة واحدة.",
    shortEn: "Wound dressing, single use.",
    price: 180,
    regulatory: "medical_device",
    categorySlug: "materiel-medical",
    image: "/images/products/compresses-steriles.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000017",
    slug: "dentifrice",
    nameFr: "Dentifrice doux au fluor — 75 ml",
    nameAr: "معجون أسنان لطيف بالفلور — 75 مل",
    nameEn: "Gentle fluoride toothpaste — 75 ml",
    shortFr: "Protection caries et fraîcheur, usage quotidien.",
    shortAr: "حماية من التسوس وانتعاش، للاستعمال اليومي.",
    shortEn: "Cavity protection and freshness, daily use.",
    price: 280,
    regulatory: "parapharmacy",
    categorySlug: "hygiene",
    image: "/images/products/dentifrice.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000018",
    slug: "savon-antiseptique",
    nameFr: "Savon antiseptique liquide — 250 ml",
    nameAr: "صابون مطهر سائل — 250 مل",
    nameEn: "Liquid antiseptic soap — 250 ml",
    shortFr: "Hygiène des mains et de la peau, pompe doseuse.",
    shortAr: "لنظافة اليدين والبشرة، مضخة جرعات.",
    shortEn: "Hand and skin hygiene, pump dispenser.",
    price: 340,
    regulatory: "parapharmacy",
    categorySlug: "hygiene",
    image: "/images/products/savon-antiseptique.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-000000000019",
    slug: "coton-hydrophile",
    nameFr: "Coton hydrophile — 100 g",
    nameAr: "قطن طبي — 100 غ",
    nameEn: "Absorbent cotton wool — 100 g",
    shortFr: "Soins du visage, du nourrisson et petits soins.",
    shortAr: "للعناية بالوجه والرضّع والإسعافات الصغيرة.",
    shortEn: "For face care, infants and small treatments.",
    price: 160,
    regulatory: "medical_device",
    categorySlug: "hygiene",
    image: "/images/products/coton-hydrophile.jpg"
  },
  {
    id: "p0000000-0000-4000-8000-00000000001a",
    slug: "gants-nitrile",
    nameFr: "Gants nitrile non poudrés — boîte de 100",
    nameAr: "قفازات نيتريل غير مطاطية — علبة 100",
    nameEn: "Powder-free nitrile gloves — box of 100",
    shortFr: "Usage unique, toucher précis, tailles assorties.",
    shortAr: "للاستعمال مرة واحدة، ملمس دقيق، مقاسات متعددة.",
    shortEn: "Single use, precise touch, assorted sizes.",
    price: 950,
    regulatory: "medical_device",
    categorySlug: "materiel-medical",
    image: "/images/products/gants-nitrile.jpg"
  }
];

export const DEMO_PRODUCTS: StorefrontProduct[] = SEEDS.map((seed, index) => {
  const category = DEMO_CATEGORIES.find((entry) => entry.slug === seed.categorySlug);
  const createdAt = demoCreatedAt(index);
  return {
    id: seed.id,
    slug: seed.slug,
    name_fr: seed.nameFr,
    name_ar: seed.nameAr,
    name_en: seed.nameEn,
    short_description_fr: seed.shortFr,
    short_description_ar: seed.shortAr,
    short_description_en: seed.shortEn,
    description_fr: `${seed.shortFr} Se conformer à la notice. Tenir hors de portée des enfants. Les médicaments sur ordonnance ne sont pas vendus en ligne.`,
    description_ar: `${seed.shortAr} يُرجى الرجوع إلى النشرة. يُحفظ بعيدًا عن متناول الأطفال. لا تُباع الأدوية بوصفة طبية عبر الإنترنت.`,
    description_en: `${seed.shortEn} Follow the leaflet. Keep out of reach of children. Prescription medicines are not sold online.`,
    price_dzd: seed.price,
    regulatory_class: seed.regulatory,
    is_featured: Boolean(seed.featured),
    category_id: category?.id ?? "",
    category_slug: seed.categorySlug,
    category_name_fr: category?.name_fr ?? "",
    category_name_ar: category?.name_ar ?? "",
    category_name_en: category?.name_en ?? "",
    brand_name: null,
    in_stock: seed.inStock ?? true,
    image_url: seed.image,
    image_alt: seed.nameFr,
    created_at: createdAt,
    is_new: isNewArrival(createdAt)
  };
});

// ---------------------------------------------------------------------------
// Lookup / search helpers (mirror the SQL `search_storefront_products` RPC)
// ---------------------------------------------------------------------------

export function demoProductBySlug(slug: string): StorefrontProduct | null {
  return DEMO_PRODUCTS.find((product) => product.slug === slug) ?? null;
}

export function demoSearchProducts(options: {
  search?: string;
  categorySlug?: string;
  featured?: boolean;
  inStock?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: "featured" | "newest" | "price_asc" | "price_desc";
  limit?: number;
  offset?: number;
}): { products: StorefrontProduct[]; total: number } {
  const search = options.search?.trim().toLowerCase() ?? "";
  const filtered = DEMO_PRODUCTS.filter((product) => {
    if (options.categorySlug && product.category_slug !== options.categorySlug) return false;
    if (options.featured && !product.is_featured) return false;
    if (options.inStock && !product.in_stock) return false;
    if (options.minPrice !== undefined && product.price_dzd < options.minPrice) return false;
    if (options.maxPrice !== undefined && product.price_dzd > options.maxPrice) return false;
    if (search) {
      const haystack = [
        product.name_fr,
        product.name_ar,
        product.name_en,
        product.short_description_fr,
        product.short_description_ar,
        product.category_name_fr,
        product.category_name_ar,
        product.category_name_en
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (options.sort) {
    case "price_asc":
      sorted.sort((a, b) => a.price_dzd - b.price_dzd || a.name_fr.localeCompare(b.name_fr));
      break;
    case "price_desc":
      sorted.sort((a, b) => b.price_dzd - a.price_dzd || a.name_fr.localeCompare(b.name_fr));
      break;
    case "newest":
      sorted.sort(
        (a, b) => b.created_at.localeCompare(a.created_at) || a.name_fr.localeCompare(b.name_fr)
      );
      break;
    default:
      sorted.sort(
        (a, b) =>
          Number(b.is_featured) - Number(a.is_featured) ||
          b.created_at.localeCompare(a.created_at) ||
          a.name_fr.localeCompare(b.name_fr)
      );
  }

  const offset = Math.max(options.offset ?? 0, 0);
  const limit = Math.min(Math.max(options.limit ?? 12, 1), 48);
  return {
    products: sorted.slice(offset, offset + limit),
    total: sorted.length
  };
}

export function demoRelatedProducts(categorySlug: string, excludeId: string): StorefrontProduct[] {
  return DEMO_PRODUCTS.filter(
    (product) => product.category_slug === categorySlug && product.id !== excludeId
  ).slice(0, 4);
}

export function demoProductById(id: string): StorefrontProduct | null {
  return DEMO_PRODUCTS.find((product) => product.id === id) ?? null;
}

// ---------------------------------------------------------------------------
// Settings preview (the pharmacy configures the real ones in /admin/settings)
// ---------------------------------------------------------------------------

export const DEMO_SETTINGS: PublicSettingsLike = {
  storeName: "DAWACARE",
  whatsapp: DEMO_WHATSAPP,
  supportEmail: "support@dawacare-preview.example",
  supportPhone: "+213 000 000 000",
  announcements: {
    fr: "Aperçu local — catalogue de démonstration, aucune commande réelle n'est enregistrée.",
    ar: "معاينة محلية — كتالوج تجريبي، لا يتم تسجيل أي طلبات حقيقية.",
    en: "Local preview — demonstration catalogue, no real orders are recorded."
  }
};
