import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Product } from "@/types";
import { getProductById } from "@/data/products";

interface WishlistState {
  items: string[];
  add: (productId: string) => void;
  remove: (productId: string) => void;
  toggle: (productId: string) => void;
  clear: () => void;
  has: (productId: string) => boolean;
  getProducts: () => Product[];
  moveAllToCart: () => Product[];
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      add: (productId) => {
        const items = get().items;
        if (!items.includes(productId)) {
          set({ items: [...items, productId] });
        }
      },

      remove: (productId) => {
        set({ items: get().items.filter((id) => id !== productId) });
      },

      toggle: (productId) => {
        const items = get().items;
        if (items.includes(productId)) {
          set({ items: items.filter((id) => id !== productId) });
        } else {
          set({ items: [...items, productId] });
        }
      },

      clear: () => set({ items: [] }),

      has: (productId) => get().items.includes(productId),

      getProducts: () => {
        return get().items.map((id) => getProductById(id)).filter(Boolean) as Product[];
      },

      moveAllToCart: () => {
        const products = get().getProducts();
        get().clear();
        return products;
      },
    }),
    {
      name: "dh:wishlist",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);