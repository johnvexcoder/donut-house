import type { Product } from "@/types";
import { PRODUCTS, searchProducts, getProductBySlug } from "@/data/products";
import { sleep } from "@/lib/format";

export const TRENDING_SEARCHES = [
  "chocolate",
  "strawberry",
  "vegan",
  "box",
  "cream",
  "caramel",
  "galaxy",
  "matcha",
  "birthday",
  "midnight",
];

export const RECENT_SEARCHES_KEY = "dh:searchHistory";

export async function searchProductsMock(query: string): Promise<Product[]> {
  await sleep(150);
  if (!query.trim()) return [];
  return searchProducts(query);
}

export async function getSearchSuggestions(query: string): Promise<string[]> {
  await sleep(80);
  if (!query.trim()) return TRENDING_SEARCHES;

  const q = query.toLowerCase();
  const matches = new Set<string>();

  for (const product of PRODUCTS) {
    const haystack = [
      product.name,
      ...product.flavors,
      ...product.tags,
      product.category,
    ].join(" ").toLowerCase();

    if (haystack.includes(q)) {
      for (const flavor of product.flavors) {
        if (flavor.toLowerCase().includes(q)) matches.add(flavor);
      }
      for (const tag of product.tags) {
        if (tag.toLowerCase().includes(q)) matches.add(tag);
      }
      if (product.category.toLowerCase().includes(q)) matches.add(product.category);
      if (product.name.toLowerCase().includes(q)) matches.add(product.name);
    }
  }

  return Array.from(matches).slice(0, 8);
}

export async function getRecentSearches(): Promise<string[]> {
  await sleep(30);
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export async function addRecentSearch(query: string): Promise<void> {
  await sleep(20);
  if (typeof window === "undefined" || !query.trim()) return;
  try {
    const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
    const searches = stored ? JSON.parse(stored) : [];
    const filtered = searches.filter((s: string) => s.toLowerCase() !== query.toLowerCase());
    filtered.unshift(query.trim());
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(filtered.slice(0, 10)));
  } catch {
    // ignore
  }
}

export async function clearRecentSearches(): Promise<void> {
  await sleep(20);
  if (typeof window === "undefined") return;
  localStorage.removeItem(RECENT_SEARCHES_KEY);
}

export function highlightMatch(text: string, query: string): string {
  if (!query.trim()) return text;
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escapedQuery})`, "gi");
  const parts = text.split(regex);
  return parts.join("");
}

export function getTrendingSearches(): string[] {
  return TRENDING_SEARCHES;
}
