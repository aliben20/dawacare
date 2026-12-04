"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";

import type { CartItem } from "@/lib/types";

const STORAGE_KEY = "dawacare_cart_v1";
const MAX_QUANTITY = 50;

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  count: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function parseStoredCart(raw: string): CartItem[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
      .map((item) => ({
        productId: String(item.productId ?? ""),
        slug: String(item.slug ?? ""),
        name: String(item.name ?? ""),
        price: Number(item.price ?? 0),
        imageUrl: typeof item.imageUrl === "string" ? item.imageUrl : null,
        quantity: Math.min(
          MAX_QUANTITY,
          Math.max(1, Math.floor(Number(item.quantity ?? 1)))
        )
      }))
      .filter(
        (item) =>
          item.productId.length > 0 &&
          item.slug.length > 0 &&
          item.name.length > 0 &&
          Number.isFinite(item.price) &&
          item.price >= 0
      );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) setItems(parseStoredCart(raw));
      } catch {
        // Storage may be disabled; the cart simply remains in memory.
      } finally {
        if (!cancelled) setHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota/private mode failures.
    }
  }, [items, hydrated]);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY) return;
      setItems(event.newValue ? parseStoredCart(event.newValue) : []);
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, quantity = 1) => {
      const safeQuantity = Math.min(MAX_QUANTITY, Math.max(1, Math.floor(quantity)));
      setItems((current) => {
        const existing = current.find((entry) => entry.productId === item.productId);
        if (existing) {
          return current.map((entry) =>
            entry.productId === item.productId
              ? {
                  ...entry,
                  quantity: Math.min(MAX_QUANTITY, entry.quantity + safeQuantity)
                }
              : entry
          );
        }
        return [...current, { ...item, quantity: safeQuantity }];
      });
    },
    []
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (!Number.isFinite(quantity) || quantity <= 0) {
      setItems((current) => current.filter((entry) => entry.productId !== productId));
      return;
    }
    setItems((current) =>
      current.map((entry) =>
        entry.productId === productId
          ? { ...entry, quantity: Math.min(MAX_QUANTITY, Math.floor(quantity)) }
          : entry
      )
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((current) => current.filter((entry) => entry.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return {
      items,
      hydrated,
      count,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart
    };
  }, [items, hydrated, addItem, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
