import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Product } from "@/types";
import { getProductById } from "@/data/products";

const MAX_RECENT = 12;

interface RecentlyViewedState {
  items: string[];
  add: (productId: string) => void;
  getProducts: () => Product[];
  clear: () => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set, get) => ({
      items: [],

      add: (productId) => {
        const items = get().items.filter((id) => id !== productId);
        items.unshift(productId);
        set({ items: items.slice(0, MAX_RECENT) });
      },

      getProducts: () => {
        return get().items.map((id) => getProductById(id)).filter(Boolean) as Product[];
      },

      clear: () => set({ items: [] }),
    }),
    {
      name: "dh:recentlyViewed",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);