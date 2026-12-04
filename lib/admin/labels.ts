import type {
  OrderStatus,
  PaymentStatus,
  ProductStatus,
  PurchaseOrderStatus,
  ShipmentStatus,
  StockMovementType
} from "@/lib/types";

export const orderStatusLabels: Record<OrderStatus, string> = {
  submitted: "Envoyée",
  pending_review: "À vérifier",
  confirmed: "Confirmée",
  preparing: "En préparation",
  dispatched: "Expédiée",
  delivered: "Livrée",
  rejected: "Refusée",
  cancelled: "Annulée",
  failed_delivery: "Livraison échouée"
};

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  unpaid: "Non payée",
  pending: "Partielle",
  paid: "Payée",
  partially_refunded: "Part. remboursée",
  refunded: "Remboursée",
  failed: "Échouée"
};

export const productStatusLabels: Record<ProductStatus, string> = {
  draft: "Brouillon",
  active: "Actif",
  archived: "Archivé"
};

export const movementLabels: Record<StockMovementType, string> = {
  receipt: "Réception",
  reservation: "Réservation",
  reservation_release: "Libération",
  sale: "Vente",
  adjustment: "Ajustement",
  return: "Retour",
  damage: "Avarie",
  transfer: "Transfert"
};

export const purchaseOrderStatusLabels: Record<PurchaseOrderStatus, string> = {
  draft: "Brouillon",
  ordered: "Commandé",
  partially_received: "Part. reçu",
  received: "Reçu",
  cancelled: "Annulé"
};

export const shipmentStatusLabels: Record<ShipmentStatus, string> = {
  pending: "En attente",
  dispatched: "Expédié",
  in_transit: "En transit",
  delivered: "Livré",
  failed: "Échec",
  returned: "Retourné"
};

export const statusOptions: OrderStatus[] = [
  "submitted",
  "pending_review",
  "confirmed",
  "preparing",
  "dispatched",
  "delivered",
  "rejected",
  "cancelled",
  "failed_delivery"
];

export function nextOrderStatuses(status: OrderStatus): OrderStatus[] {
  switch (status) {
    case "submitted":
      return ["pending_review", "cancelled"];
    case "pending_review":
      return ["confirmed", "rejected", "cancelled"];
    case "confirmed":
      return ["preparing", "cancelled"];
    case "preparing":
      return ["dispatched", "cancelled"];
    case "dispatched":
      return ["delivered", "failed_delivery"];
    case "failed_delivery":
      return ["cancelled"];
    default:
      return [];
  }
}

export function adminDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("fr-DZ", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(date);
}

export function adminDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("fr-DZ", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

export function adminMoney(value: number | string | null | undefined): string {
  const amount = Number(value ?? 0);
  if (!Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat("fr-DZ", {
    style: "currency",
    currency: "DZD",
    maximumFractionDigits: 2
  }).format(amount);
}
