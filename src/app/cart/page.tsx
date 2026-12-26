"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Plus, Minus, Trash2, Heart, ArrowRight, Truck, Sparkles, Shield, CheckCircle, AlertTriangle, Search, ShoppingBag, Box } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Price } from "@/components/ui/Price";
import { DonutArt } from "@/components/ui/DonutArt";
import { formatPrice } from "@/lib/format";
import { getProductById } from "@/data/products";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { useUIStore } from "@/store/ui";

export default function CartPage() {
  const { items, removeItem, updateQty, getSubtotal, getValidatedItems } = useCartStore();
  const { toggle: toggleWishlist, has } = useWishlistStore();
  const { addToast } = useUIStore();

  const { valid, unavailable } = getValidatedItems();
  const subtotal = getSubtotal();

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-md">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-muted/20">
            <ShoppingBag className="h-12 w-12 text-muted" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-foreground mb-2">Your Bag is Empty</h1>
          <p className="text-muted mb-8">Looks like you haven't added any cosmic donuts yet</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/menu">
              <Button size="lg" className="w-full sm:w-auto">
                <ShoppingBag className="h-5 w-5 mr-2" />
                Browse Menu
              </Button>
            </Link>
            <Link href="/build-a-box">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                <Box className="h-5 w-5 mr-2" />
                Build a Box
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-4xl font-semibold text-foreground">Shopping Bag</h1>
              <p className="text-muted mt-1">{items.length} item{items.length !== 1 ? "s" : ""} • {items.reduce((sum, i) => sum + i.qty, 0)} donuts total</p>
            </div>
            <Button variant="ghost" onClick={() => window.location.href = "/menu"}>
              <Sparkles className="h-4.5 w-4.5 mr-2" />
              Continue Shopping
            </Button>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {unavailable.length > 0 && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-error/10 border border-error/20 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-5 w-5 text-error" />
                  <h3 className="font-semibold text-error">Some items are unavailable</h3>
                </div>
                <p className="text-sm text-muted mb-3">These items have sold out. They've been removed from your bag.</p>
                <ul className="space-y-1 text-sm text-muted">
                  {unavailable.map((item) => (
                    <li key={item.lineId}>• {item.name}</li>
                  ))}
                </ul>
              </motion.div>
            )}

            <div className="space-y-3">
              {valid.map((item, index) => {
                const product = getProductById(item.productId);
                const isFavorite = has(item.productId);
                return (
                  <motion.article
                    key={item.lineId}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex gap-4 p-4 rounded-xl bg-surface border border-border"
                  >
                    <Link href={product ? `/product/${product.slug}` : "#"} className="flex-shrink-0 relative">
                      <DonutArt paletteId={product?.images[0] ?? "vanilla"} size={80} animated={false} />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link href={product ? `/product/${product.slug}` : "#"} className="font-medium text-foreground hover:underline">
                            {product?.name}
                          </Link>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleWishlist(item.productId)}
                            className={cn("p-2 rounded-lg text-muted hover:text-error hover:bg-background transition-colors", isFavorite && "text-error")}
                            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                          >
                            <Heart className={cn("h-4.5 w-4.5", isFavorite && "fill-current")} />
                          </button>
                          <button
                            onClick={() => removeItem(item.lineId)}
                            className="p-2 rounded-lg text-muted hover:text-error hover:bg-background transition-colors"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQty(item.lineId, item.qty - 1)}
                            disabled={item.qty <= 1}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground hover:bg-background disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-10 text-center font-medium text-foreground">{item.qty}</span>
                          <button
                            onClick={() => updateQty(item.lineId, item.qty + 1)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground hover:bg-background transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <Price amount={item.unitPrice * item.qty} size="md" />
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>

          <aside className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="sticky top-24"
            >
              <div className="card-surface rounded-2xl p-5 mb-6">
                <h2 className="font-semibold text-foreground mb-4">Order Summary</h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted">Subtotal</span>
                    <Price amount={subtotal} size="md" />
                  </div>
                  <div className="flex justify-between text-muted">
                    <span>Delivery</span>
                    <span>Calculated at checkout</span>
                  </div>
                </div>
                <div className="border-t border-border pt-3 mt-3">
                  <div className="flex justify-between text-base font-semibold">
                    <span>Estimated Total</span>
                    <Price amount={subtotal} size="xl" />
                  </div>
                </div>
              </div>

              <div className="card-surface rounded-2xl p-5 mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="h-5 w-5 text-berry" />
                  <span className="font-semibold text-foreground">Secure Checkout</span>
                </div>
                <p className="text-sm text-muted">Demo checkout - No real payments are processed</p>
              </div>

              <div className="card-surface rounded-2xl p-5">
                <h3 className="font-semibold text-foreground mb-4">You Might Also Like</h3>
                <div className="space-y-3">
                  {["vanilla-orbit", "cinnamon-comet", "lemon-drop-quasar", "espresso-comet"].map((slug) => {
                    const p = getProductById(slug);
                    return p ? (
                      <Link key={p.id} href={`/product/${p.slug}`} className="flex items-center gap-3 p-3 rounded-xl bg-surface border border-border hover:border-primary/50 transition-colors">
                        <DonutArt paletteId={p.images[0]} size={48} animated={false} />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">{p.name}</p>
                          <Price amount={p.price} size="sm" />
                        </div>
                      </Link>
                    ) : null;
                  })}
                </div>
              </div>
            </motion.div>
          </aside>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-end">
          <Link href="/menu">
            <Button variant="outline" size="lg">
              <ArrowRight className="h-4.5 w-4.5 mr-1.5 rotate-180" />
              Continue Shopping
            </Button>
          </Link>
          <Link href="/checkout">
            <Button size="lg" disabled={valid.length === 0} className="w-full sm:w-auto">
              <Truck className="h-5 w-5 mr-2" />
              Checkout
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}