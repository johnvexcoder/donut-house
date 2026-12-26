"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronRight, Hand, Heart, Minus, Plus, Star, Truck } from "lucide-react";
import { DonutStage } from "@/components/donut/DonutStage";
import { DonutArt } from "@/components/ui/DonutArt";
import { ProductCard } from "@/components/products/ProductCard";
import { PALETTES } from "@/data/palettes";
import { CATEGORIES } from "@/data/categories";
import { PRODUCTS, getDefaultVariants, getVariantPrice, isVariantAvailable } from "@/data/products";
import { boxCountFor, boxLooksFor, isBoxProduct, lookIdFor, scaleFor } from "@/lib/donut3d/configure";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { useUIStore } from "@/store/ui";
import { useRecentlyViewedStore } from "@/store/recentlyViewed";
import type { Product, SelectedVariants, VariantGroup } from "@/types";

const ease = [0.22, 1, 0.36, 1] as const;
const MAX_QTY = 24;

export function ProductView({ product }: { product: Product }) {
  const reduce = useReducedMotion();
  const stageWrap = useRef<HTMLDivElement>(null);
  const [opts, setOpts] = useState<SelectedVariants>(() => getDefaultVariants(product));
  const [qty, setQty] = useState(1);

  const addItem = useCartStore((s) => s.addItem);
  const addToast = useUIStore((s) => s.addToast);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const isFavorite = useWishlistStore((s) => s.items.includes(product.id));
  const addRecentlyViewed = useRecentlyViewedStore((s) => s.add);

  useEffect(() => {
    addRecentlyViewed(product.id);
  }, [product.id, addRecentlyViewed]);

  const boxed = isBoxProduct(product);
  const boxLooks = useMemo(() => (boxed ? boxLooksFor(product, opts) : []), [boxed, product, opts]);
  const look = boxed ? boxLooks[0] : lookIdFor(product, opts);
  const palette = PALETTES[look.split("-")[0]] ?? PALETTES.vanilla;
  const unit = getVariantPrice(product, opts);
  const available = isVariantAvailable(product, opts);
  const category = CATEGORIES.find((c) => c.slug === product.category);
  const sizeLabel = product.variants.find((g) => g.id === "size")?.options.find((o) => o.id === opts.size)?.label;
  const isTwoDozen = opts.size === "box24";

  const related = useMemo(
    () =>
      PRODUCTS.filter((p) => p.id !== product.id && p.category === product.category)
        .concat(PRODUCTS.filter((p) => p.id !== product.id && p.category !== product.category && p.popular))
        .slice(0, 4),
    [product],
  );

  const addToBag = () => {
    if (!available) return;
    addItem(product.id, qty, opts as Record<string, string>);
    addToast({ type: "success", title: `Added ${qty > 1 ? `${qty} × ` : ""}${product.name} to your bag` });
  };

  const choose = (group: VariantGroup["id"], id: string) => setOpts((o) => ({ ...o, [group]: id }));

  return (
    <article className="pb-28 lg:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 pt-4 text-sm text-muted">
          <Link href="/menu" className="hover:text-foreground">
            Menu
          </Link>
          {category && (
            <>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{category.name}</span>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="truncate text-foreground" aria-current="page">
            {product.name}
          </span>
        </nav>

        <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
          {/* The donut, built from the options below */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div
              ref={stageWrap}
              className="box-stock relative aspect-square overflow-hidden rounded-[2rem] transition-[background-color] duration-700 sm:aspect-[5/4] lg:aspect-square"
              style={{ backgroundColor: `color-mix(in oklab, ${palette.glazeLight} 26%, var(--box))` }}
            >
              <DonutStage
                flavor={look}
                size={boxed ? undefined : scaleFor(opts)}
                boxCount={boxed ? boxCountFor(opts) : undefined}
                boxFlavors={boxed ? boxLooks.slice(1).concat(boxLooks[0]) : undefined}
                boxFit={1.2}
                interactive={!boxed}
                startPoured
                hoverTarget={stageWrap}
                label={`${product.name}${sizeLabel ? `, ${sizeLabel}` : ""}`}
                className="absolute inset-0"
                fallback={
                  <div className="flex h-full items-center justify-center">
                    <DonutArt paletteId={look} size={420} className="w-3/4" />
                  </div>
                }
              />
              {!boxed && (
                <p className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-surface/80 px-3.5 py-1.5 text-sm font-medium text-foreground/75 backdrop-blur">
                  <Hand className="h-4 w-4" aria-hidden="true" />
                  Drag to spin
                </p>
              )}
              {boxed && isTwoDozen && (
                <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-surface/80 px-3.5 py-1.5 text-sm font-medium text-foreground/75 backdrop-blur">
                  Comes as two boxes of 12
                </p>
              )}
              {product.badge && (
                <span className="absolute left-4 top-4 rounded-full bg-foreground px-3 py-1 text-sm font-semibold text-background">{product.badge}</span>
              )}
            </div>
          </div>

          {/* Details and options */}
          <div className="min-w-0">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease }}
            >
              <h1 className="font-display text-[clamp(2.4rem,4.6vw,3.8rem)] leading-[0.98] text-foreground text-balance">{product.name}</h1>
              <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-foreground/75 hover:text-foreground">
                <span className="flex" aria-hidden="true">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className={cn("h-4 w-4", i < Math.round(product.rating) ? "fill-accent text-accent" : "text-border")} />
                  ))}
                </span>
                <span>
                  {product.rating.toFixed(1)} from {product.reviewCount.toLocaleString()} reviews
                </span>
              </a>
              <p className="mt-5 max-w-[36rem] text-lg leading-relaxed text-foreground/80">{product.description}</p>

              <div className="mt-6 flex items-baseline gap-3" aria-live="polite">
                <span className="font-display text-4xl text-foreground">{formatPrice(unit)}</span>
                {product.originalPrice && product.originalPrice > product.price && unit === product.price && (
                  <span className="text-lg text-muted line-through">{formatPrice(product.originalPrice)}</span>
                )}
                <span className="text-muted">{boxed ? "per box" : "each"}</span>
              </div>
            </motion.div>

            <div className="mt-8 space-y-7">
              {product.variants.map((group) => (
                <OptionGroup key={group.id} group={group} selected={opts[group.id]} onChoose={(id) => choose(group.id, id)} />
              ))}
            </div>

            {/* Quantity and add */}
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <div className="flex h-14 items-center rounded-full border border-border bg-surface">
                <button
                  type="button"
                  aria-label="One less"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  className="flex h-14 w-12 items-center justify-center rounded-l-full text-foreground disabled:text-border"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <output className="w-8 text-center text-lg font-semibold tabular-nums" aria-label="Quantity">
                  {qty}
                </output>
                <button
                  type="button"
                  aria-label="One more"
                  onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
                  disabled={qty >= MAX_QTY}
                  className="flex h-14 w-12 items-center justify-center rounded-r-full text-foreground disabled:text-border"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <motion.button
                type="button"
                onClick={addToBag}
                disabled={!available}
                whileTap={available ? { scale: 0.96 } : undefined}
                className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-foreground px-7 text-base font-semibold text-background shadow-[0_14px_30px_-14px_rgba(58,28,18,0.7)] transition-colors hover:bg-secondary hover:text-white disabled:bg-border disabled:text-muted disabled:shadow-none"
              >
                {available ? `Add to bag · ${formatPrice(unit * qty)}` : "Sold out in this combination"}
              </motion.button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-pressed={isFavorite}
                aria-label={isFavorite ? "Remove from favorites" : "Save to favorites"}
                className={cn(
                  "flex h-14 w-14 items-center justify-center rounded-full border transition-colors",
                  isFavorite ? "border-secondary bg-secondary/10 text-secondary" : "border-border bg-surface text-foreground hover:border-foreground/40",
                )}
              >
                <Heart className={cn("h-5 w-5", isFavorite && "fill-current")} />
              </button>
            </div>

            <p className="mt-5 flex items-start gap-2.5 text-foreground/70">
              <Truck className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
              Same-day delivery from our shops in Makati, BGC, Quezon City and Pasay. Priority riders reach most addresses in 45 minutes.
            </p>
            {product.stock > 0 && product.stock < 20 && <p className="mt-2 text-secondary">Only {product.stock} left today.</p>}

            <Details product={product} />
          </div>
        </div>

        <Reviews product={product} />

        {related.length > 0 && (
          <section aria-labelledby="related-title" className="mt-20">
            <h2 id="related-title" className="font-display text-3xl text-foreground sm:text-4xl">
              Good with this
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile add bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-4 py-3 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={addToBag}
          disabled={!available}
          className="flex h-13 w-full items-center justify-center rounded-full bg-foreground py-3.5 text-base font-semibold text-background disabled:bg-border disabled:text-muted"
        >
          {available ? `Add ${qty > 1 ? `${qty} ` : ""}to bag · ${formatPrice(unit * qty)}` : "Sold out in this combination"}
        </button>
      </div>
    </article>
  );
}

function OptionGroup({ group, selected, onChoose }: { group: VariantGroup; selected?: string; onChoose: (id: string) => void }) {
  const current = group.options.find((o) => o.id === selected);
  return (
    <fieldset>
      <legend className="flex w-full items-baseline justify-between gap-3">
        <span className="font-semibold text-foreground">{group.label}</span>
        <span className="truncate text-sm text-muted">{current?.label}</span>
      </legend>
      <div role="radiogroup" aria-label={group.label} className="mt-3 flex flex-wrap gap-2">
        {group.options.map((o) => {
          const on = o.id === selected;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={!o.available}
              onClick={() => onChoose(o.id)}
              className={cn(
                "relative rounded-full border px-4 py-2.5 text-[0.95rem] transition-colors",
                on ? "border-foreground bg-foreground text-background" : "border-border bg-surface text-foreground hover:border-foreground/40",
                !o.available && "cursor-not-allowed border-dashed text-muted line-through opacity-60 hover:border-border",
              )}
            >
              {o.label}
              {o.priceAdjustment !== 0 && (
                <span className={cn("ml-1.5 tabular-nums", on ? "text-background/70" : "text-muted")}>
                  {o.priceAdjustment > 0 ? "+" : "−"}
                  {formatPrice(Math.abs(o.priceAdjustment))}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {current?.lowStock && current.available && <p className="mt-2 text-sm text-secondary">Only {current.stock} left with {current.label.toLowerCase()}.</p>}
    </fieldset>
  );
}

function Details({ product }: { product: Product }) {
  const n = product.nutrition;
  return (
    <div className="mt-10 divide-y divide-border border-y border-border">
      <details className="group py-4" open>
        <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-foreground">
          Ingredients
          <Plus className="h-4 w-4 transition-transform group-open:rotate-45" aria-hidden="true" />
        </summary>
        <ul className="mt-3 space-y-1.5 text-foreground/75">
          {product.ingredients.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
        {product.allergens.length > 0 && (
          <p className="mt-3 text-foreground/75">
            <span className="font-semibold text-foreground">Contains:</span> {product.allergens.join(", ")}
          </p>
        )}
      </details>
      <details className="group py-4">
        <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-foreground">
          Nutrition per donut
          <Plus className="h-4 w-4 transition-transform group-open:rotate-45" aria-hidden="true" />
        </summary>
        <dl className="mt-3 grid grid-cols-5 gap-2 text-center">
          {[
            ["Calories", `${n.calories}`],
            ["Fat", `${n.fat} g`],
            ["Carbs", `${n.carbs} g`],
            ["Protein", `${n.protein} g`],
            ["Sugar", `${n.sugar} g`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-surface px-1 py-3">
              <dt className="text-xs text-muted">{k}</dt>
              <dd className="mt-0.5 font-semibold tabular-nums text-foreground">{v}</dd>
            </div>
          ))}
        </dl>
      </details>
      <details className="group py-4">
        <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-foreground">
          Storage
          <Plus className="h-4 w-4 transition-transform group-open:rotate-45" aria-hidden="true" />
        </summary>
        <p className="mt-3 text-foreground/75">
          Best the day it arrives. Keep in the box at room temperature and eat within 24 hours. Filled donuts go in the fridge after 4 hours.
        </p>
      </details>
    </div>
  );
}

function Reviews({ product }: { product: Product }) {
  if (product.reviewSnippets.length === 0) return null;
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="mt-20 scroll-mt-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="reviews-title" className="font-display text-3xl text-foreground sm:text-4xl">
          What people say
        </h2>
        <p className="text-foreground/70">
          <span className="font-display text-2xl text-foreground">{product.rating.toFixed(1)}</span> average from {product.reviewCount.toLocaleString()} reviews
        </p>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {product.reviewSnippets.map((r) => (
          <figure key={r} className="rounded-[1.75rem] bg-surface p-6 shadow-[0_1px_0_var(--border)]">
            <blockquote className="text-lg leading-relaxed text-foreground">&ldquo;{r}&rdquo;</blockquote>
          </figure>
        ))}
      </div>
    </section>
  );
}
