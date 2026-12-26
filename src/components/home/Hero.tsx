"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Hand, Plus } from "lucide-react";
import { DonutStage } from "@/components/donut/DonutStage";
import { DonutArt } from "@/components/ui/DonutArt";
import { PALETTES } from "@/data/palettes";
import { getDefaultVariants, getProductById } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { useCartStore } from "@/store/cart";
import { useUIStore } from "@/store/ui";
import { cn } from "@/lib/cn";

const FLAVORS = [
  { productId: "galaxy-glaze", palette: "galaxy", word: "Galaxy" },
  { productId: "strawberry-nebula", palette: "strawberry", word: "Strawberry" },
  { productId: "dark-chocolate-void", palette: "chocolate", word: "Chocolate" },
  { productId: "pistachio-matrix", palette: "pistachio", word: "Pistachio" },
  { productId: "salted-caramel-eclipse", palette: "caramel", word: "Caramel" },
  { productId: "birthday-supernova", palette: "birthday", word: "Birthday" },
] as const;

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const [active, setActive] = useState(0);
  const heroRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const addItem = useCartStore((s) => s.addItem);
  const addToast = useUIStore((s) => s.addToast);

  const flavor = FLAVORS[active];
  const product = getProductById(flavor.productId)!;
  const palette = PALETTES[flavor.palette];

  const addToBag = () => {
    addItem(product.id, 1, getDefaultVariants(product) as Record<string, string>);
    addToast({ type: "success", title: `Added ${product.name} to your bag` });
  };

  const rise = (delay: number) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay, ease } };

  return (
    <section
      ref={heroRef}
      aria-labelledby="hero-title"
      className="box-stock relative isolate overflow-hidden pt-24 transition-[background-color] duration-700 sm:pt-28 lg:min-h-[100svh]"
      style={{ backgroundColor: `color-mix(in oklab, ${palette.glazeLight} var(--hero-mix), var(--box))` }}
    >
      {/* Giant flavor word behind the donut */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[76%] -z-10 -translate-y-1/2 overflow-hidden sm:top-[70%] lg:top-1/2">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={flavor.word}
            initial={reduce ? { opacity: 0 } : { y: "40%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { y: "-40%", opacity: 0 }}
            transition={{ duration: 0.7, ease }}
            className="whitespace-nowrap text-center font-display text-[30vw] leading-none lg:translate-x-[18%] lg:text-[21vw]"
            style={{ color: `color-mix(in oklab, ${palette.glaze} 22%, transparent)` }}
          >
            {flavor.word}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-4 px-4 sm:px-6 lg:min-h-[calc(100svh-7rem)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-0 lg:px-8">
        <div className="relative z-10 min-w-0 pb-4 lg:pb-16">
          <h1 id="hero-title" className="font-display text-[clamp(2.9rem,6.2vw,5.6rem)] leading-[0.94] tracking-[-0.01em] text-foreground text-balance">
            <motion.span className="block" {...rise(0.05)}>
              Glazed this morning.
            </motion.span>
            <motion.span className="block" {...rise(0.15)}>
              At your door tonight.
            </motion.span>
          </h1>
          <motion.p {...rise(0.28)} className="mt-6 max-w-[34rem] text-lg leading-relaxed text-foreground/75 sm:text-xl">
            Brioche rings proofed for 18 hours, fried in small batches and dipped by hand in Makati. Pick a flavor and watch it get glazed.
          </motion.p>

          {/* Flavor picker */}
          <motion.div {...rise(0.4)} className="mt-8">
            <div role="radiogroup" aria-label="Choose a flavor" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-2 pt-1 no-scrollbar">
              {FLAVORS.map((f, i) => {
                const selected = i === active;
                const p = getProductById(f.productId)!;
                return (
                  <button
                    key={f.productId}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={p.name}
                    onClick={() => setActive(i)}
                    className={cn(
                      "group relative flex h-[4.5rem] w-[4.5rem] flex-shrink-0 items-center justify-center rounded-full transition-[background-color,box-shadow] duration-300",
                      selected ? "bg-surface shadow-[0_10px_24px_-12px_rgba(122,38,62,0.6)]" : "hover:bg-surface/60",
                    )}
                  >
                    <DonutArt paletteId={f.palette} size={60} className={cn("transition-transform duration-300", selected ? "scale-110" : "group-hover:scale-105")} />
                    {selected && (
                      <motion.span layoutId="flavor-ring" className="absolute inset-0 rounded-full ring-2 ring-foreground" transition={{ type: "spring", stiffness: 420, damping: 32 }} />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-4">
              <div className="min-w-0" aria-live="polite">
                <p className="font-display text-2xl leading-tight text-foreground">{product.name}</p>
                <p className="text-foreground/65">
                  {formatPrice(product.price)} each, {product.rating.toFixed(1)} stars from {product.reviewCount.toLocaleString()} reviews
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <motion.button
                type="button"
                onClick={addToBag}
                whileTap={{ scale: 0.95 }}
                className="flex h-14 items-center gap-2 rounded-full bg-foreground px-7 text-base font-semibold text-background shadow-[0_14px_30px_-14px_rgba(58,28,18,0.7)] transition-colors hover:bg-secondary hover:text-white"
              >
                <Plus className="h-5 w-5" aria-hidden="true" />
                Add {flavor.word.toLowerCase()} to bag
              </motion.button>
              <Link
                href="/build-a-box"
                className="flex h-14 items-center rounded-full border-2 border-foreground/80 px-7 text-base font-semibold text-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                Build a box
              </Link>
            </div>
          </motion.div>
        </div>

        {/* The donut */}
        <div className="relative -mx-4 h-[min(92vw,30rem)] sm:mx-0 sm:h-[34rem] lg:h-[min(46rem,82svh)]">
          <DonutStage
            flavor={flavor.palette}
            hoverTarget={heroRef}
            className="absolute inset-0"
            label={`3D model of the ${product.name} donut. Drag to spin it.`}
            fallback={<DonutArt paletteId={flavor.palette} fill className="!absolute inset-[8%]" />}
          />
          <p className="pointer-events-none absolute bottom-3 right-4 flex items-center gap-1.5 rounded-full bg-surface/70 px-3 py-1.5 text-sm font-medium text-foreground/70 backdrop-blur sm:bottom-6 lg:right-10">
            <Hand className="h-4 w-4" aria-hidden="true" />
            Drag to spin
          </p>
        </div>
      </div>
    </section>
  );
}
