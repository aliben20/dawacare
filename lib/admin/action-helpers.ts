import "server-only";

import { StaffActionError } from "@/lib/auth/session";
import { errorState, type ActionState } from "@/lib/actions/types";

const errorMessages: Record<string, string> = {
  AUTH_REQUIRED: "Votre session a expiré. Reconnectez-vous.",
  FORBIDDEN: "Vous n’avez pas la permission d’effectuer cette action.",
  MFA_REQUIRED: "Une vérification en deux étapes récente est requise.",
  MFA_SETUP_REQUIRED: "Activez la double authentification avant de continuer.",
  NOT_CONFIGURED: "Le serveur n’est pas configuré (Supabase ou clé serveur manquante).",
  INVALID_ORDER_TRANSITION: "Cette transition de statut n’est pas autorisée.",
  ORDER_NOT_FOUND: "Commande introuvable.",
  PRODUCT_NOT_FOUND: "Produit introuvable.",
  INVENTORY_ROW_MISSING: "Ligne d’inventaire introuvable.",
  STOCK_BELOW_RESERVED:
    "La quantité physique ne peut pas descendre sous la quantité réservée.",
  ZERO_QUANTITY: "La quantité doit être différente de zéro.",
  INVALID_MOVEMENT: "Ce type de mouvement n’autorise pas ce sens de quantité.",
  NOTE_TOO_LONG: "La note est trop longue.",
  EMAIL_EXISTS: "Cette adresse e-mail est déjà utilisée.",
  WEAK_PASSWORD: "Le mot de passe ne respecte pas la politique minimale.",
  RATE_LIMITED: "Trop de tentatives. Réessayez dans quelques minutes.",
  DELIVERY_MIN_ORDER: "Le panier est sous le minimum de livraison.",
  PROMO_INVALID: "Code promotionnel invalide.",
  PROMO_EXPIRED: "Code promotionnel expiré.",
  PROMO_LIMIT_REACHED: "Ce code promotionnel a atteint sa limite.",
  PRODUCT_NOT_SELLABLE: "Un produit n’est plus disponible à la vente.",
  OUT_OF_STOCK: "Stock insuffisant pour un produit.",
  INSUFFICIENT_STOCK: "Stock insuffisant pour un produit.",
  BATCH_EXPIRED: "Un lot expiré bloque cette opération.",
  ADDRESS_NOT_FOUND: "Adresse de livraison introuvable.",
  INVALID_COMMUNE: "Commune invalide.",
  COMMUNE_WILAYA_MISMATCH: "La commune ne correspond pas à la wilaya.",
  INVALID_AMOUNT: "Montant invalide.",
  LAST_OWNER: "Impossible de retirer le dernier propriétaire actif.",
  SELF_DEACTIVATION: "Vous ne pouvez pas désactiver votre propre accès.",
  USER_NOT_FOUND: "Aucun compte utilisateur ne correspond à cette adresse e-mail."
};

function translateCode(message: string): string {
  const key = message.toUpperCase();
  for (const [code, text] of Object.entries(errorMessages)) {
    if (key.includes(code)) return text;
  }
  if (key.includes("DUPLICATE") || key.includes("UNIQUE")) {
    return "Cette valeur existe déjà (identifiant, code ou e-mail en double).";
  }
  if (key.includes("CHECK CONSTRAINT") || key.includes("VIOLATES")) {
    return "Les données ne respectent pas les règles de validation du serveur.";
  }
  return "L’opération a échoué. Vérifiez les données puis réessayez.";
}

export function adminErrorState(error: unknown): ActionState {
  if (error instanceof StaffActionError) {
    return errorState(errorMessages[error.code] ?? "Accès refusé.");
  }
  if (error instanceof Error) {
    return errorState(translateCode(error.message));
  }
  return errorState("L’opération a échoué. Réessayez.");
}

export function success(message: string, redirectTo?: string): ActionState {
  return { status: "success", message, redirectTo };
}

export function failure(message: string): ActionState {
  return errorState(message);
}
