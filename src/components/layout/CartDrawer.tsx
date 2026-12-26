"use client";

import { Fragment } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, Trash2, Heart, Star, Tag, Truck } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { Badge } from "@/components/ui/Badge";
import { DonutArt } from "@/components/ui/DonutArt";
import { formatPrice } from "@/lib/format";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { useUIStore } from "@/store/ui";
import { useCheckoutStore } from "@/store/checkout";
import { getProductById, getVariantPrice, getDefaultVariants, groupOf } from "@/data/products";
import type { CartItem, CartOptions } from "@/types";

function getOptionLabel(group: { options: { id: string; label: string }[] }, value: string | undefined) {
  if (!value) return "";
  const opt = group.options.find((o) => o.id === value);
  return opt?.label ?? value;
}

export function CartDrawer() {
  const { isOpen, close, items, getSubtotal, removeItem, updateQty, updateOptions, appliedPromo, promoError, applyPromo, removePromo, getValidatedItems } = useCartStore();
  const { toggle: toggleWishlist, has } = useWishlistStore();
  const { addToast } = useUIStore();
  

  const { valid, unavailable } = getValidatedItems();
  const subtotal = getSubtotal();

  const handlePromoSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const input = form.elements.namedItem("promo") as HTMLInputElement;
    if (input?.value) {
      applyPromo(input.value);
    }
  };

  const renderOptions = (item: CartItem) => {
    const product = getProductById(item.productId);
    if (!product) return null;

    const sizeGroup = groupOf(product.variants, "size");
    const glazeGroup = groupOf(product.variants, "glaze");
    const fillingGroup = groupOf(product.variants, "filling");
    const toppingsGroup = groupOf(product.variants, "toppings");

    const opts = item.options ?? getDefaultVariants(product);

    return (
      <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
        {sizeGroup && opts.size && (
          <Badge variant="default" size="sm">{getOptionLabel(sizeGroup, opts.size)}</Badge>
        )}
        {glazeGroup && opts.glaze && (
          <Badge variant="info" size="sm">{getOptionLabel(glazeGroup, opts.glaze)}</Badge>
        )}
        {fillingGroup && opts.filling && opts.filling !== "none" && (
          <Badge variant="default" size="sm">Filled: {getOptionLabel(fillingGroup, opts.filling)}</Badge>
        )}
        {toppingsGroup && opts.toppings && opts.toppings !== "plain" && (
          <Badge variant="default" size="sm">{getOptionLabel(toppingsGroup, opts.toppings)}</Badge>
        )}
      </div>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <Fragment>
          <motion.div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            aria-hidden="true"
          />
          <motion.aside
            className="fixed right-0 top-0 z-50 h-full w-full max-w-md bg-surface border-l border-border shadow-shadow-float flex flex-col"
            initial={{ x: 400 }}
            animate={{ x: 0 }}
            exit={{ x: 400 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
          >
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 className="text-lg font-semibold text-foreground">Shopping Bag</h2>
              <button onClick={close} className="flex h-9 w-9 items-center justify-center rounded-xl text-muted hover:text-foreground hover:bg-background transition-colors" aria-label="Close cart">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted/20">
                    <Truck className="h-8 w-8 text-muted" />
                  </div>
                  <h3 className="text-lg font-medium text-foreground">Your bag is empty</h3>
                  <p className="mt-1 text-sm text-muted">Add some delicious donuts to get started</p>
                  <Button className="mt-6 w-full" onClick={() => { close(); window.location.href = "/menu"; }}>
                    Browse Menu
                  </Button>
                </div>
              ) : (
                <>
                  {items.map((item) => {
                    const product = getProductById(item.productId);
                    const isFavorite = has(item.productId);

                    return (
                      <motion.div
                        key={item.lineId}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="flex gap-3 p-3 rounded-xl bg-elevated border border-border"
                      >
                        <Link href={`/product/${product?.slug}`} className="flex-shrink-0 relative" aria-label={`View ${product?.name}`}>
                          <DonutArt paletteId={product?.images[0] ?? "vanilla"} size={64} animated={false} />
                        </Link>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <Link href={`/product/${product?.slug}`} className="font-medium text-foreground hover:underline line-clamp-1">
                                {product?.name}
                              </Link>
                              {renderOptions(item)}
                            </div>
                            <button
                              onClick={() => toggleWishlist(item.productId)}
                              className={cn("flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:text-error hover:bg-background transition-colors", isFavorite && "text-error fill-error")}
                              aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                            >
                              <Heart className={cn("h-4.5 w-4.5", isFavorite && "fill-current")} />
                            </button>
                          </div>

                          <div className="mt-2 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => updateQty(item.lineId, item.qty - 1)}
                                disabled={item.qty <= 1}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground hover:bg-background disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-8 text-center font-medium text-foreground">{item.qty}</span>
                              <button
                                onClick={() => updateQty(item.lineId, item.qty + 1)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground hover:bg-background transition-colors"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div className="flex items-center gap-2">
                              <Price amount={getVariantPrice(product!, item.options ?? {})} size="sm" />
                              <button
                                onClick={() => removeItem(item.lineId)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:text-error hover:bg-background transition-colors"
                                aria-label="Remove item"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}

                  {unavailable.length > 0 && (
                    <div className="rounded-xl bg-error/10 border border-error/20 p-3">
                      <p className="text-sm text-error font-medium">Some items are no longer available</p>
                      <p className="text-xs text-muted mt-1">They have been removed from your bag automatically.</p>
                    </div>
                  )}

                  <div className="border-t border-border pt-4 space-y-3">
                    <form onSubmit={handlePromoSubmit} className="flex gap-2">
                      <input
                        name="promo"
                        type="text"
                        placeholder="Promo code"
                        className="flex-1 h-10 px-4 rounded-xl bg-elevated border border-border text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent"
                        aria-label="Promo code"
                      />
                      <Button type="submit" size="sm">Apply</Button>
                    </form>
                    {appliedPromo && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-success font-medium">Code applied: {appliedPromo.code}</span>
                        <span className="text-success font-semibold">−{formatPrice(appliedPromo.discount)}</span>
                      </div>
                    )}
                    {promoError && <p className="text-sm text-error" role="alert">{promoError}</p>}

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between text-muted"><span>Subtotal</span><Price amount={subtotal} size="sm" /></div>
                      <div className="flex justify-between text-muted"><span>Est. Delivery</span><span>Calculated at checkout</span></div>
                      {appliedPromo && <div className="flex justify-between text-success"><span>Discount</span><span>−{formatPrice(appliedPromo.discount)}</span></div>}
                    </div>
                  </div>
                </>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-border p-4 space-y-3">
                <div className="flex justify-between text-base font-semibold">
                  <span>Total</span>
                  <Price amount={subtotal} size="lg" />
                </div>
                <Button className="w-full" size="lg" onClick={() => { close(); window.open("/checkout"); }}>
                  <Truck className="h-4.5 w-4.5 mr-2" />
                  Checkout
                </Button>
                <p className="text-center text-xs text-muted flex items-center justify-center gap-1.5">
                  <Star className="h-3.5 w-3.5 text-gold" />
                  <span>Earn ~{Math.floor(subtotal / 100)} Donut Points</span>
                </p>
              </div>
            )}
          </motion.aside>
        </Fragment>
      )}
    </AnimatePresence>
  );
}