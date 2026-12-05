import { describe, expect, it } from "vitest";

import { DEMO_WILAYAS } from "@/lib/demo/catalog";
import {
  DEMO_COMMUNES,
  demoCommuneById,
  demoCommunesForWilaya
} from "@/lib/demo/communes";

describe("demo communes", () => {
  it("seeds the 1,541 official communes", () => {
    expect(DEMO_COMMUNES).toHaveLength(1541);
    expect(new Set(DEMO_COMMUNES.map((commune) => commune.id)).size).toBe(1541);
  });

  it("covers all 69 wilayas with at least two communes each", () => {
    const codes = new Set(DEMO_COMMUNES.map((commune) => commune.wilaya_code));
    expect(codes.size).toBe(69);
    for (const wilaya of DEMO_WILAYAS) {
      expect(demoCommunesForWilaya(wilaya.code).length).toBeGreaterThanOrEqual(2);
    }
  });

  it("has unique French names per wilaya and real Arabic names", () => {
    const pairs = new Set(
      DEMO_COMMUNES.map((commune) => `${commune.wilaya_code}|${commune.name_fr}`)
    );
    expect(pairs.size).toBe(DEMO_COMMUNES.length);
    for (const commune of DEMO_COMMUNES) {
      expect(commune.name_fr.length).toBeGreaterThan(0);
      expect(commune.name_ar).toMatch(/[\u0600-\u06FF]/);
      expect(commune.name_en).toBe(commune.name_fr);
    }
  });

  it("filters by wilaya and looks up by id", () => {
    const algiers = demoCommunesForWilaya(16);
    expect(algiers).toHaveLength(57);
    expect(algiers.every((commune) => commune.wilaya_code === 16)).toBe(true);

    const first = algiers[0];
    expect(demoCommuneById(first.id)).toEqual(first);
    expect(demoCommuneById(99999)).toBeUndefined();
    expect(demoCommunesForWilaya(999)).toEqual([]);
  });
});
