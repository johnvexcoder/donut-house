import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { searchProductsMock, getSearchSuggestions, getRecentSearches, addRecentSearch, clearRecentSearches, getTrendingSearches } from "@/services/search";
import type { Product } from "@/types";

interface SearchState {
  query: string;
  results: Product[];
  suggestions: string[];
  recentSearches: string[];
  trendingSearches: string[];
  isLoading: boolean;
  isOpen: boolean;

  setQuery: (query: string) => void;
  search: (query: string) => Promise<void>;
  loadSuggestions: (query: string) => Promise<void>;
  loadRecent: () => Promise<void>;
  loadTrending: () => void;
  addRecent: (query: string) => Promise<void>;
  clearRecent: () => Promise<void>;
  open: () => void;
  close: () => void;
  toggle: (isOpen: boolean) => void;
  clear: () => void;
}

export const useSearchStore = create<SearchState>()(
  persist(
    (set, get) => ({
      query: "",
      results: [],
      suggestions: [],
      recentSearches: [],
      trendingSearches: [],
      isLoading: false,
      isOpen: false,

      setQuery: (query) => set({ query }),

      search: async (query) => {
        set({ isLoading: true, query });
        try {
          const results = await searchProductsMock(query);
          set({ results, isLoading: false });
          if (query.trim()) {
            await get().addRecent(query);
          }
        } catch {
          set({ results: [], isLoading: false });
        }
      },

      loadSuggestions: async (query) => {
        if (!query.trim()) {
          set({ suggestions: get().trendingSearches });
          return;
        }
        const suggestions = await getSearchSuggestions(query);
        set({ suggestions });
      },

      loadRecent: async () => {
        const recent = await getRecentSearches();
        set({ recentSearches: recent });
      },

      loadTrending: () => {
        set({ trendingSearches: getTrendingSearches() });
      },

      addRecent: async (query) => {
        await addRecentSearch(query);
        const recent = await getRecentSearches();
        set({ recentSearches: recent });
      },

      clearRecent: async () => {
        await clearRecentSearches();
        set({ recentSearches: [] });
      },

      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),

      clear: () => set({ query: "", results: [], suggestions: [], isOpen: false }),
      toggle: (isOpen) => set({ isOpen }),
    }),
    {
      name: "dh:search",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        recentSearches: state.recentSearches,
      }),
    },
  ),
);