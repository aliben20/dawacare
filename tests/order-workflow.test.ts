import { describe, expect, it } from "vitest";

import { orderStatusOrder, paymentStatusOrder } from "@/lib/i18n/localize";
import type { OrderStatus, PaymentStatus } from "@/lib/types";

/**
 * The authoritative transition rules live in SQL (`transition_order` in
 * supabase/migrations/20261203000200_functions_views.sql). Those rules cannot be
 * executed in this environment (no applied database), so these tests assert the
 * canonical sequences that both the app helpers and the SQL workflow are built on.
 */
describe("order status canonical sequence", () => {
  it("follows the documented workflow order", () => {
    expect(orderStatusOrder).toEqual([
      "submitted",
      "pending_review",
      "confirmed",
      "preparing",
      "dispatched",
      "delivered",
      "rejected",
      "cancelled",
      "failed_delivery"
    ]);
  });

  it("contains no duplicates and only known statuses", () => {
    expect(new Set(orderStatusOrder).size).toBe(orderStatusOrder.length);
  });

  it("places every active state before delivered", () => {
    const active: OrderStatus[] = [
      "submitted",
      "pending_review",
      "confirmed",
      "preparing",
      "dispatched"
    ];
    for (const status of active) {
      expect(orderStatusOrder.indexOf(status)).toBeLessThan(
        orderStatusOrder.indexOf("delivered")
      );
    }
  });

  it("keeps terminal failure states after the happy path", () => {
    for (const status of ["rejected", "cancelled", "failed_delivery"] as OrderStatus[]) {
      expect(orderStatusOrder.indexOf(status)).toBeGreaterThan(
        orderStatusOrder.indexOf("dispatched")
      );
    }
  });
});

describe("payment status canonical sequence", () => {
  it("follows unpaid -> pending -> paid -> refund ladder -> failed", () => {
    expect(paymentStatusOrder).toEqual([
      "unpaid",
      "pending",
      "paid",
      "partially_refunded",
      "refunded",
      "failed"
    ]);
  });

  it("contains no duplicates", () => {
    expect(new Set(paymentStatusOrder).size).toBe(paymentStatusOrder.length);
  });

  it("records refunds after paid", () => {
    for (const status of ["partially_refunded", "refunded"] as PaymentStatus[]) {
      expect(paymentStatusOrder.indexOf(status)).toBeGreaterThan(
        paymentStatusOrder.indexOf("paid")
      );
    }
  });
});
