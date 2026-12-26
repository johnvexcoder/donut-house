"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Plus, Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { DonutArt } from "@/components/ui/DonutArt";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { useUIStore } from "@/store/ui";
import { formatPrice } from "@/lib/format";
import { PALETTES } from "@/data/palettes";
import type { Product, CartOptions } from "@/types";
import { groupOf } from "@/data/products";

interface ProductCardProps {
  product: Product;
  variant?: "default" | "compact" | "featured" | "box";
  showQuickAdd?: boolean;
  showFavorite?: boolean;
  showAddToCart?: boolean;
  className?: string;
  onQuickAdd?: (product: Product, options?: CartOptions) => void;
}

function getDefaultGlaze(product: Product): string | undefined {
  const glazeGroup = groupOf(product.variants, "glaze");
  if (!glazeGroup) return undefined;
  return glazeGroup.options.find((o) => o.priceAdjustment === 0 && o.available)?.id ?? glazeGroup.options[0]?.id;
}

export function ProductCard({ product, variant = "default", showQuickAdd = true, showFavorite = true, className, onQuickAdd }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const isFavorite = useWishlistStore((s) => s.has(product.id));
  const addToast = useUIStore((s) => s.addToast);

  const image = product.images[0] ?? "vanilla";
  const tint = PALETTES[image.split("-")[0]] ?? PALETTES.vanilla;
  const soldOut = product.stock <= 0;

  const handleQuickAdd = () => {
    const options: CartOptions = { size: "regular", glaze: getDefaultGlaze(product), filling: "none", toppings: "plain" };
    if (onQuickAdd) onQuickAdd(product, options);
    else addItem(product.id, 1, options as Record<string, string>);
    addToast({ type: "success", title: `Added ${product.name} to your bag` });
  };

  const handleFavorite = () => {
    toggleWishlist(product.id);
    addToast({ type: isFavorite ? "info" : "success", title: isFavorite ? "Removed from favorites" : "Saved to favorites", message: product.name });
  };

  return (
    <article className={cn("group relative flex flex-col", className)}>
      <div
        className="relative aspect-[5/4] overflow-hidden rounded-[1.75rem] transition-shadow duration-300 group-hover:shadow-shadow-float"
        style={{ background: `radial-gradient(120% 90% at 50% 0%, color-mix(in oklab, ${tint.glazeLight} 42%, var(--surface)), color-mix(in oklab, ${tint.glaze} 26%, var(--box)))` }}
      >
        <Link href={`/product/${product.slug}`} className="absolute inset-0 flex items-center justify-center" aria-label={`View ${product.name}`}>
          <DonutArt
            paletteId={image}
            fill
            className="!absolute inset-[6%] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2 group-hover:rotate-[-4deg] group-hover:scale-[1.04]"
          />
        </Link>

        {(product.badge || product.new) && (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-surface/90 px-2.5 py-1 text-xs font-semibold text-foreground shadow-sm">
            {product.badge ?? "New"}
          </span>
        )}

        {showFavorite && (
          <motion.button
            type="button"
            onClick={handleFavorite}
            whileTap={{ scale: 0.85 }}
            className={cn(
              "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 shadow-sm transition-colors",
              isFavorite ? "text-secondary" : "text-foreground/60 hover:text-secondary",
            )}
            aria-pressed={isFavorite}
            aria-label={isFavorite ? `Remove ${product.name} from favorites` : `Save ${product.name} to favorites`}
          >
            <Heart className={cn("h-4 w-4", isFavorite && "fill-current")} />
          </motion.button>
        )}
      </div>

      <div className={cn("flex flex-1 flex-col px-1 pt-3.5", variant === "compact" && "pt-2.5")}>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-[1.2rem] leading-tight text-foreground">
            <Link href={`/product/${product.slug}`} className="hover:text-secondary">
              {product.name}
            </Link>
          </h3>
          {product.rating > 0 && (
            <span className="mt-0.5 flex flex-shrink-0 items-center gap-1 text-sm font-medium text-muted" aria-label={`Rated ${product.rating} out of 5`}>
              <Star className="h-3.5 w-3.5 fill-gold text-gold" aria-hidden="true" />
              {product.rating.toFixed(1)}
            </span>
          )}
        </div>
        {variant !== "compact" && <p className="mt-1 line-clamp-2 text-[0.95rem] leading-snug text-muted">{product.shortDescription}</p>}

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <p className="flex items-baseline gap-2">
            <span className="text-lg font-bold tabular-nums text-foreground">{formatPrice(product.price)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-sm tabular-nums text-muted line-through">{formatPrice(product.originalPrice)}</span>
            )}
            {product.vegan && <span className="rounded-full bg-mint/15 px-2 py-0.5 text-xs font-semibold text-success">Vegan</span>}
          </p>
          {showQuickAdd && (
            <motion.button
              type="button"
              onClick={handleQuickAdd}
              disabled={soldOut}
              whileTap={{ scale: 0.9 }}
              className="flex h-10 items-center gap-1.5 rounded-full bg-foreground pl-3 pr-4 text-sm font-semibold text-background transition-colors hover:bg-secondary hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to bag`}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {soldOut ? "Sold out" : "Add"}
            </motion.button>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProductCardGrid({ products, ...props }: { products: Product[] } & Omit<ProductCardProps, "product">) {
  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} {...props} />
      ))}
    </div>
  );
}

export function ProductCardSkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true" aria-label="Loading donuts">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          <div className="aspect-[5/4] rounded-[1.75rem] animate-shimmer" />
          <div className="mt-4 h-5 w-2/3 rounded-full animate-shimmer" />
          <div className="mt-2 h-4 w-full rounded-full animate-shimmer" />
        </div>
      ))}
    </div>
  );
}
