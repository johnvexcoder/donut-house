"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ProductCard } from "@/components/products/ProductCard";
import { PRODUCTS } from "@/data/products";
import { cn } from "@/lib/cn";

const FILTERS = [
  { id: "all", label: "Everything" },
  { id: "signature", label: "Signature" },
  { id: "fruity", label: "Fruity" },
  { id: "chocolate", label: "Chocolate" },
  { id: "premium", label: "Premium" },
  { id: "vegan", label: "Vegan" },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

export function CounterGrid() {
  const [filter, setFilter] = useState<FilterId>("all");

  const products = useMemo(() => {
    const singles = PRODUCTS.filter((p) => !["boxes", "mini"].includes(p.category));
    const list =
      filter === "all"
        ? singles.filter((p) => p.featured || p.popular)
        : filter === "vegan"
          ? singles.filter((p) => p.vegan)
          : singles.filter((p) => p.category === filter);
    return list.slice(0, 8);
  }, [filter]);

  return (
    <section aria-labelledby="counter-title" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <h2 id="counter-title" className="font-display text-[clamp(2.4rem,5vw,4rem)] leading-[0.95] text-foreground">
            On the counter today
          </h2>
          <p className="mt-4 text-lg text-muted">Every flavor below was fried this morning. When a tray sells out, it is gone until tomorrow.</p>
        </div>
        <Link href="/menu" className="text-base font-semibold text-foreground underline decoration-secondary decoration-2 underline-offset-[6px] hover:text-secondary">
          See the full menu
        </Link>
      </div>

      <LayoutGroup>
        <div role="tablist" aria-label="Filter flavors" className="-mx-4 mt-10 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:px-0">
          {FILTERS.map((f) => {
            const selected = f.id === filter;
            return (
              <button
                key={f.id}
                role="tab"
                aria-selected={selected}
                onClick={() => setFilter(f.id)}
                className={cn(
                  "relative flex-shrink-0 rounded-full px-5 py-2.5 text-[0.95rem] font-semibold transition-colors",
                  selected ? "text-background" : "bg-surface text-foreground/75 hover:text-foreground",
                )}
              >
                {selected && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-foreground" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <span className="relative">{f.label}</span>
              </button>
            );
          })}
        </div>

        <motion.div layout className="mt-10 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {products.map((product) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </LayoutGroup>
    </section>
  );
}
