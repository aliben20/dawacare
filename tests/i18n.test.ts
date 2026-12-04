import { describe, expect, it } from "vitest";

import {
  defaultLocale,
  isRtl,
  localeCookieName,
  locales,
  normalizeLocale
} from "@/lib/i18n/config";
import { errorKeyFromMessage } from "@/lib/i18n/errors";
import { localizeField } from "@/lib/i18n/localize";

describe("locale config", () => {
  it("exposes exactly fr, ar and en with fr as default", () => {
    expect(locales).toEqual(["fr", "ar", "en"]);
    expect(defaultLocale).toBe("fr");
    expect(localeCookieName).toBe("dc_locale");
  });

  it("flags Arabic as the only RTL locale", () => {
    expect(isRtl("ar")).toBe(true);
    expect(isRtl("fr")).toBe(false);
    expect(isRtl("en")).toBe(false);
  });

  it("normalises unknown locales to the default", () => {
    expect(normalizeLocale("ar")).toBe("ar");
    expect(normalizeLocale("en")).toBe("en");
    expect(normalizeLocale("de")).toBe("fr");
    expect(normalizeLocale(null)).toBe("fr");
    expect(normalizeLocale(undefined)).toBe("fr");
    expect(normalizeLocale("")).toBe("fr");
  });
});

describe("localizeField", () => {
  const row = {
    name_fr: "Paracétamol",
    name_ar: "باراسيتامول",
    name_en: "Paracetamol"
  };

  it("returns the requested locale", () => {
    expect(localizeField(row, "name", "ar")).toBe("باراسيتامول");
    expect(localizeField(row, "name", "en")).toBe("Paracetamol");
    expect(localizeField(row, "name", "fr")).toBe("Paracétamol");
  });

  it("falls back to French when the requested locale is missing", () => {
    expect(localizeField({ name_fr: "Seul" }, "name", "ar")).toBe("Seul");
  });

  it("returns an empty string when nothing is available", () => {
    expect(localizeField({ name_ar: "فقط عربي" }, "name", "fr")).toBe("");
    expect(localizeField({}, "name", "fr")).toBe("");
    expect(localizeField(null, "name", "fr")).toBe("");
    expect(localizeField(undefined, "name", "fr")).toBe("");
  });

  it("ignores blank strings in favour of the fallback", () => {
    expect(localizeField({ name_fr: "Français", name_en: "   " }, "name", "en")).toBe("Français");
  });
});

describe("errorKeyFromMessage", () => {
  it("maps known server error codes", () => {
    expect(errorKeyFromMessage("AUTH_REQUIRED")).toBe("auth_required");
    expect(errorKeyFromMessage("JWT expired or invalid")).toBe("auth_required");
    expect(errorKeyFromMessage("FORBIDDEN: not your order")).toBe("forbidden");
    expect(errorKeyFromMessage("MFA_REQUIRED for this action")).toBe("mfa_required");
    expect(errorKeyFromMessage("OUT_OF_STOCK: quantity 3 requested")).toBe("out_of_stock");
    expect(errorKeyFromMessage("INSUFFICIENT_STOCK")).toBe("insufficient_stock");
    expect(errorKeyFromMessage("INVALID_ORDER_TRANSITION submitted -> delivered")).toBe(
      "invalid_order_transition"
    );
    expect(errorKeyFromMessage("ORDER_CANNOT_BE_CANCELLED")).toBe("order_cannot_be_cancelled");
    expect(errorKeyFromMessage("EXPIRED_BATCH_PRESENT in order")).toBe("expired_batch_present");
    expect(errorKeyFromMessage("PROMO_INVALID code")).toBe("promo_invalid");
    expect(errorKeyFromMessage("EMAIL_NOT_CONFIRMED")).toBe("email_not_confirmed");
    expect(errorKeyFromMessage("RATE_LIMITED, slow down")).toBe("rate_limited");
    expect(errorKeyFromMessage("WEAK_PASSWORD")).toBe("weak_password");
    expect(errorKeyFromMessage("LAST_OWNER cannot be removed")).toBe("last_owner");
  });

  it("is case-insensitive and tolerant of surrounding text", () => {
    expect(errorKeyFromMessage("Error: auth_required (session)")).toBe("auth_required");
  });

  it("falls back to generic", () => {
    expect(errorKeyFromMessage("Something unexpected happened")).toBe("generic");
    expect(errorKeyFromMessage(null)).toBe("generic");
    expect(errorKeyFromMessage("")).toBe("generic");
  });
});
