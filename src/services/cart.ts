import type { CartItem, Product, CartOptions } from "@/types";
import { getProductBySlug, getProductById, getVariantPrice, getDefaultVariants, isVariantAvailable } from "@/data/products";
import { generateId } from "@/lib/format";

export function buildCartItem(
  product: Product,
  qty: number,
  options: CartOptions = {},
): CartItem {
  const size = options.size ?? getDefaultVariants(product).size ?? "regular";
  const glaze = options.glaze ?? getDefaultVariants(product).glaze;
  const filling = options.filling ?? getDefaultVariants(product).filling ?? "none";
  const toppings = options.toppings ?? getDefaultVariants(product).toppings ?? "plain";

  const finalOptions: CartOptions = {
    size,
    glaze,
    filling,
    toppings,
    giftNote: options.giftNote,
    boxId: options.boxId,
    boxSize: options.boxSize,
  };

  const unitPrice = getVariantPrice(product, finalOptions);

  return {
    lineId: generateId("line"),
    productId: product.id,
    qty,
    options: finalOptions,
    isBox: product.category === "boxes" || product.category === "mini",
    unitPrice,
    name: product.name,
    image: product.images[0] ?? "",
  };
}

export function computeLineTotal(item: CartItem): number {
  return item.unitPrice * item.qty;
}

export function computeSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + computeLineTotal(item), 0);
}

export function computeItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.qty, 0);
}

export function mergeCartItems(existing: CartItem[], incoming: CartItem): CartItem[] {
  const key = makeItemKey(incoming);
  const idx = existing.findIndex((item) => makeItemKey(item) === key);
  if (idx >= 0) {
    const merged = [...existing];
    merged[idx] = { ...merged[idx], qty: merged[idx].qty + incoming.qty };
    return merged;
  }
  return [...existing, incoming];
}

function makeItemKey(item: CartItem): string {
  const opts = item.options;
  if (!opts) return item.productId;
  const parts = [
    item.productId,
    opts.size ?? "",
    opts.glaze ?? "",
    opts.filling ?? "",
    opts.toppings ?? "",
    opts.giftNote ?? "",
    opts.boxId ?? "",
    opts.boxSize ?? "",
  ];
  return parts.join("|");
}

export function removeCartItem(items: CartItem[], lineId: string): CartItem[] {
  return items.filter((item) => item.lineId !== lineId);
}

export function updateCartItemQty(items: CartItem[], lineId: string, qty: number): CartItem[] {
  if (qty <= 0) return removeCartItem(items, lineId);
  return items.map((item) =>
    item.lineId === lineId ? { ...item, qty } : item,
  );
}

export function updateCartItemOptions(
  items: CartItem[],
  lineId: string,
  options: CartOptions,
): CartItem[] {
  return items.map((item) => {
    if (item.lineId !== lineId) return item;
    const product = getProductById(item.productId);
    if (!product) return item;
    const newUnitPrice = getVariantPrice(product, options);
    return { ...item, options, unitPrice: newUnitPrice };
  });
}

export function clearCart(): CartItem[] {
  return [];
}

export function validateCartItems(items: CartItem[]): { valid: CartItem[]; unavailable: CartItem[] } {
  const valid: CartItem[] = [];
  const unavailable: CartItem[] = [];
  for (const item of items) {
    const product = getProductById(item.productId);
    if (!product || !isVariantAvailable(product, item.options ?? {})) {
      unavailable.push(item);
    } else {
      valid.push(item);
    }
  }
  return { valid, unavailable };
}