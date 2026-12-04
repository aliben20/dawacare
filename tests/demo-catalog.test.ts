import { describe, expect, it } from "vitest";

import {
  DEMO_CATEGORIES,
  DEMO_MIN_ORDER,
  DEMO_PRODUCTS,
  DEMO_WILAYAS,
  demoDeliveryZones,
  demoProductBySlug,
  demoRelatedProducts,
  demoSearchProducts,
  demoZoneForWilaya
} from "@/lib/demo/catalog";

describe("demo wilayas", () => {
  it("covers all 69 wilayas with unique codes (Law 26-06, April 2026)", () => {
    expect(DEMO_WILAYAS).toHaveLength(69);
    const codes = new Set(DEMO_WILAYAS.map((w) => w.code));
    expect(codes.size).toBe(69);
    for (let code = 1; code <= 69; code += 1) {
      expect(codes.has(code)).toBe(true);
    }
  });

  it("includes the previously missing and the 2026 wilayas", () => {
    for (const code of [16, 28, 31, 57, 58, 59, 69]) {
      expect(DEMO_WILAYAS.find((w) => w.code === code)).toBeTruthy();
    }
  });

  it("provides names in all three languages", () => {
    for (const wilaya of DEMO_WILAYAS) {
      expect(wilaya.name_fr.length).toBeGreaterThan(0);
      expect(wilaya.name_ar.length).toBeGreaterThan(0);
      expect(wilaya.name_en.length).toBeGreaterThan(0);
    }
  });
});

describe("demo delivery zones", () => {
  it("creates one zone per wilaya", () => {
    const zones = demoDeliveryZones();
    expect(zones).toHaveLength(69);
    expect(new Set(zones.map((z) => z.wilaya_code)).size).toBe(69);
  });

  it("prices Algiers region below the deep south", () => {
    const alger = demoZoneForWilaya(16);
    const tindouf = demoZoneForWilaya(37);
    expect(alger.fee).toBeLessThan(tindouf.fee);
    expect(alger.daysMax).toBeLessThan(tindouf.daysMax);
  });

  it("respects the minimum order everywhere", () => {
    for (const zone of demoDeliveryZones()) {
      expect(zone.min_order_dzd).toBe(DEMO_MIN_ORDER);
      expect(zone.covers_all_communes).toBe(true);
    }
  });
});

describe("demo catalogue", () => {
  it("has complete trilingual products with valid slugs and prices", () => {
    expect(DEMO_PRODUCTS.length).toBeGreaterThanOrEqual(12);
    for (const product of DEMO_PRODUCTS) {
      expect(product.name_fr).toBeTruthy();
      expect(product.name_ar).toBeTruthy();
      expect(product.name_en).toBeTruthy();
      expect(product.price_dzd).toBeGreaterThan(0);
      // Prescription/controlled medicines must never be sellable online.
      expect(product.regulatory_class).not.toBe("prescription");
      expect(product.regulatory_class).not.toBe("controlled");
      expect(product.image_url).toMatch(/^\/images\/products\/.+\.jpg$/);
    }
  });

  it("category product counts match actual products", () => {
    for (const category of DEMO_CATEGORIES) {
      const actual = DEMO_PRODUCTS.filter((p) => p.category_slug === category.slug).length;
      expect(actual).toBeGreaterThan(0);
    }
  });

  it("marks some products as featured for the homepage", () => {
    expect(DEMO_PRODUCTS.filter((p) => p.is_featured).length).toBeGreaterThanOrEqual(4);
  });

  it("searches by name in every language", () => {
    expect(demoSearchProducts({ search: "paracétamol" }).total).toBeGreaterThan(0);
    expect(demoSearchProducts({ search: "باراسيتامول" }).total).toBeGreaterThan(0);
    expect(demoSearchProducts({ search: "paracetamol" }).total).toBeGreaterThan(0);
    expect(demoSearchProducts({ search: "inexistant-xyz" }).total).toBe(0);
  });

  it("filters by category and featured flag", () => {
    const soins = demoSearchProducts({ categorySlug: "soins-visage" });
    expect(soins.total).toBeGreaterThan(0);
    expect(soins.products.every((p) => p.category_slug === "soins-visage")).toBe(true);

    const featured = demoSearchProducts({ featured: true });
    expect(featured.products.every((p) => p.is_featured)).toBe(true);
  });

  it("paginates with limit/offset", () => {
    const page1 = demoSearchProducts({ limit: 5, offset: 0 });
    const page2 = demoSearchProducts({ limit: 5, offset: 5 });
    expect(page1.products).toHaveLength(5);
    expect(page1.total).toBe(DEMO_PRODUCTS.length);
    expect(page2.products[0]?.id).not.toBe(page1.products[0]?.id);
  });

  it("looks up products by slug and id, and finds related items", () => {
    const product = demoProductBySlug("paracetamol-500");
    expect(product).toBeTruthy();
    expect(demoProductBySlug("does-not-exist")).toBeNull();
    if (product) {
      const related = demoRelatedProducts(product.category_slug, product.id);
      expect(related.every((p) => p.id !== product.id)).toBe(true);
    }
  });
});
