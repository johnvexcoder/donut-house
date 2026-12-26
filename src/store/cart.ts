import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItem } from "@/types";
import {
  buildCartItem,
  computeSubtotal,
  computeItemCount,
  mergeCartItems,
  removeCartItem,
  updateCartItemQty,
  updateCartItemOptions,
  clearCart,
  validateCartItems,
} from "@/services/cart";
import { getProductById } from "@/data/products";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  promoCode: string;
  appliedPromo: { code: string; discount: number } | null;
  promoError: string | null;
  addItem: (productId: string, qty: number, options?: Record<string, string>) => void;
  removeItem: (lineId: string) => void;
  updateQty: (lineId: string, qty: number) => void;
  updateOptions: (lineId: string, options: Record<string, string>) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
  toggle: () => void;
  applyPromo: (code: string) => void;
  removePromo: () => void;
  getSubtotal: () => number;
  getItemCount: () => number;
  getValidatedItems: () => { valid: CartItem[]; unavailable: CartItem[] };
  hydrate: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      promoCode: "",
      appliedPromo: null,
      promoError: null,

      addItem: (productId, qty, options = {}) => {
        const product = getProductById(productId);
        if (!product) return;
        const newItem = buildCartItem(product, qty, options);
        const merged = mergeCartItems(get().items, newItem);
        set({ items: merged, isOpen: true });
      },

      removeItem: (lineId) => {
        set({ items: removeCartItem(get().items, lineId) });
      },

      updateQty: (lineId, qty) => {
        set({ items: updateCartItemQty(get().items, lineId, qty) });
      },

      updateOptions: (lineId, options) => {
        set({ items: updateCartItemOptions(get().items, lineId, options) });
      },

      clear: () => {
        set({ items: clearCart(), appliedPromo: null, promoError: null });
      },

      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      toggle: () => set({ isOpen: !get().isOpen }),

      applyPromo: (code) => {
        set({ promoCode: code.trim().toUpperCase() });
      },

      removePromo: () => {
        set({ promoCode: "", appliedPromo: null, promoError: null });
      },

      getSubtotal: () => computeSubtotal(get().items),
      getItemCount: () => computeItemCount(get().items),

      getValidatedItems: () => validateCartItems(get().items),

      hydrate: () => {
        // Validation happens on demand
      },
    }),
    {
      name: "dh:cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        promoCode: state.promoCode,
        appliedPromo: state.appliedPromo,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.hydrate();
        }
      },
    },
  ),
);