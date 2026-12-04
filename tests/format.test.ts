import { describe, expect, it } from "vitest";

import {
  formatDzd,
  formatDate,
  formatDateTime,
  formatNumber,
  initials,
  paymentTone,
  statusTone
} from "@/lib/format";

describe("formatDzd", () => {
  it("formats an amount with the DZD currency", () => {
    expect(formatDzd(3500, "fr")).toContain("3");
    expect(formatDzd(3500, "fr")).toMatch(/3[\u202f\s.,]500/);
  });

  it("falls back to an em dash for missing/invalid values", () => {
    expect(formatDzd(null)).toBe("—");
    expect(formatDzd(undefined)).toBe("—");
    expect(formatDzd("")).toBe("—");
    expect(formatDzd("not-a-number")).toBe("—");
  });

  it("formats zero as a real amount", () => {
    expect(formatDzd(0)).toBe(formatDzd("0"));
  });
});

describe("formatNumber", () => {
  it("formats integers per locale", () => {
    expect(formatNumber(1500, "en")).toMatch(/1,500|1500/);
  });

  it("returns an em dash for null", () => {
    expect(formatNumber(null)).toBe("—");
  });
});

describe("formatDate / formatDateTime", () => {
  it("formats an ISO date", () => {
    expect(formatDate("2026-06-15T10:30:00Z", "en")).toMatch(/Jun|juin/i);
  });

  it("returns an em dash for null and invalid dates", () => {
    expect(formatDate(null)).toBe("—");
    expect(formatDate("not-a-date")).toBe("—");
    expect(formatDateTime(undefined)).toBe("—");
  });

  it("formats date + time", () => {
    const out = formatDateTime("2026-06-15T10:30:00Z", "en");
    expect(out).toMatch(/2026/);
    expect(out).not.toBe("—");
  });
});

describe("initials", () => {
  it("takes the first letters of up to two words", () => {
    expect(initials("Amine Belkacem")).toBe("AB");
    expect(initials("ahlam  benali  youcef")).toBe("AB");
  });

  it("uppercases and handles empty input", () => {
    expect(initials("amine")).toBe("A");
    expect(initials(null)).toBe("DC");
    expect(initials("   ")).toBe("DC");
  });
});

describe("statusTone", () => {
  it("maps terminal failure states to danger", () => {
    expect(statusTone("cancelled")).toBe("danger");
    expect(statusTone("rejected")).toBe("danger");
    expect(statusTone("failed_delivery")).toBe("danger");
  });

  it("maps delivered to success", () => {
    expect(statusTone("delivered")).toBe("success");
  });

  it("maps in-progress states to info/gold/neutral", () => {
    expect(statusTone("preparing")).toBe("info");
    expect(statusTone("dispatched")).toBe("info");
    expect(statusTone("confirmed")).toBe("gold");
    expect(statusTone("submitted")).toBe("neutral");
    expect(statusTone("pending_review")).toBe("neutral");
  });
});

describe("paymentTone", () => {
  it("maps paid/refund/failed states", () => {
    expect(paymentTone("paid")).toBe("success");
    expect(paymentTone("refunded")).toBe("danger");
    expect(paymentTone("failed")).toBe("danger");
    expect(paymentTone("pending")).toBe("gold");
    expect(paymentTone("unpaid")).toBe("neutral");
    expect(paymentTone("partially_refunded")).toBe("neutral");
  });
});
