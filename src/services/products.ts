import type { Product, Category, Collection } from "@/types";
import { PRODUCTS, searchProducts, getProductBySlug, getProductById, featuredProducts, newArrivals, trendingProducts, veganProducts, seasonalProducts } from "@/data/products";
import { CATEGORIES } from "@/data/categories";
import { COLLECTIONS } from "@/data/content";

export async function getProducts(): Promise<Product[]> {
  await sleep(100);
  return PRODUCTS;
}

export async function getProduct(slug: string): Promise<Product | null> {
  await sleep(80);
  const product = getProductBySlug(slug);
  return product ?? null;
}

export async function getProductByIdService(id: string): Promise<Product | null> {
  await sleep(50);
  const product = getProductById(id);
  return product ?? null;
}

export async function searchProductsService(query: string): Promise<Product[]> {
  await sleep(120);
  return searchProducts(query);
}

export async function getProductsByCategory(categorySlug: string): Promise<Product[]> {
  await sleep(80);
  return PRODUCTS.filter((p) => p.category === categorySlug);
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  await sleep(60);
  const set = new Set(ids);
  return PRODUCTS.filter((p) => set.has(p.id) || set.has(p.slug));
}

export async function getCategories(): Promise<Category[]> {
  await sleep(50);
  return CATEGORIES;
}

export async function getCollections(): Promise<Collection[]> {
  await sleep(60);
  return COLLECTIONS;
}

export async function getCollection(slug: string): Promise<Collection | null> {
  await sleep(50);
  return COLLECTIONS.find((c) => c.slug === slug) ?? null;
}

export async function getFeaturedProducts(): Promise<Product[]> {
  await sleep(60);
  return featuredProducts;
}

export async function getNewArrivals(): Promise<Product[]> {
  await sleep(60);
  return newArrivals;
}

export async function getTrendingProducts(): Promise<Product[]> {
  await sleep(60);
  return trendingProducts;
}

export async function getVeganProducts(): Promise<Product[]> {
  await sleep(60);
  return veganProducts;
}

export async function getSeasonalProducts(): Promise<Product[]> {
  await sleep(60);
  return seasonalProducts;
}

export async function getRelatedProducts(slug: string, limit = 4): Promise<Product[]> {
  await sleep(70);
  const product = getProductBySlug(slug);
  if (!product) return [];
  return PRODUCTS.filter(
    (p) => p.slug !== slug && (p.category === product.category || p.flavors.some((f) => product.flavors.includes(f))),
  )
    .sort(() => Math.random() - 0.5)
    .slice(0, limit);
}

export function getVariantPrice(product: Product, selected: Record<string, string>): number {
  let total = product.price;
  for (const group of product.variants) {
    const selectedId = selected[group.id];
    if (selectedId) {
      const option = group.options.find((o) => o.id === selectedId);
      if (option) total += option.priceAdjustment;
    }
  }
  return total;
}

export function isVariantAvailable(product: Product, selected: Record<string, string>): boolean {
  if (product.stock <= 0) return false;
  for (const group of product.variants) {
    const selectedId = selected[group.id];
    if (selectedId) {
      const option = group.options.find((o) => o.id === selectedId);
      if (!option?.available) return false;
    }
  }
  return true;
}

export function getDefaultVariants(product: Product): Record<string, string> {
  const defaults: Record<string, string> = {};
  for (const group of product.variants) {
    const available = group.options.find((o) => o.available);
    const preferred = group.options.find((o) => o.priceAdjustment === 0 && o.available);
    defaults[group.id] = (preferred ?? available ?? group.options[0])?.id ?? "";
  }
  return defaults;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}