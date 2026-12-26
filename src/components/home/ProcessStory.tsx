"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { DonutStage, type DonutStageHandle } from "@/components/donut/DonutStage";
import { DonutArt } from "@/components/ui/DonutArt";
import { PRODUCTS } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { useBoxBuilderStore } from "@/store/boxBuilder";
import { cn } from "@/lib/cn";

const STEPS = [
  {
    title: "Proof for 18 hours",
    body: "The brioche dough rests overnight in the cold, so it tears into feathery strands instead of crumbs.",
    meta: "4°C, overnight",
  },
  {
    title: "Fry, flip once",
    body: "Ninety seconds a side at 182°C. The pale ring around the middle shows it floated high in the oil, which keeps it light.",
    meta: "182°C, 3 minutes",
  },
  {
    title: "Dip while warm",
    body: "Each ring is dipped by hand while it is still warm, so the glaze sets glossy and thin instead of cracking.",
    meta: "By hand, every one",
  },
  {
    title: "Finish in a minute",
    body: "Sprinkles, crumbs or a piped drizzle go on before the glaze skins over, so they stay put on the ride to you.",
    meta: "Before the glaze sets",
  },
];

const SIZES = [4, 6, 12] as const;
type Size = (typeof SIZES)[number];
const CHEAPEST = Math.min(...PRODUCTS.filter((p) => !["boxes", "mini"].includes(p.category)).map((p) => p.price));
const LAST = STEPS.length; // index of the box step

/**
 * Sticky scroll story: one donut goes from raw dough to finished, then drops
 * into a pink box whose size the reader picks.
 */
export function ProcessStory() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<DonutStageHandle>(null);
  const [step, setStep] = useState(0);
  const [size, setSize] = useState<Size>(6);
  const reduce = useReducedMotion();
  const setBoxSize = useBoxBuilderStore((s) => s.setSize);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start 0.55", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const p = Math.min(5, Math.max(0, v * 5.6));
    stage.current?.setProcess(reduce ? Math.ceil(p) : p);
    setStep(Math.min(LAST, Math.floor(p)));
  });

  useEffect(() => {
    stage.current?.setProcess(0);
  }, []);

  const pickSize = (n: Size) => {
    setSize(n);
    stage.current?.setBoxSize(n);
  };

  return (
    <section
      ref={section}
      aria-labelledby="process-title"
      className="relative bg-[linear-gradient(180deg,var(--blush),var(--background)_70%)] text-foreground"
    >
      <div className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 sm:pt-28 lg:px-8">
        <h2 id="process-title" className="max-w-3xl font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-[0.95]">
          How a donut gets made here
        </h2>
        <p className="mt-4 max-w-xl text-lg text-muted">Scroll to follow one ring from dough to box, then choose how many you want.</p>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:grid lg:grid-cols-[1.1fr_1fr] lg:gap-8 lg:px-8">
        {/* Sticky donut */}
        <div className="sticky top-16 z-0 h-[42svh] lg:top-0 lg:h-[100svh] lg:self-start">
          <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.9),transparent)]" aria-hidden="true" />
          <DonutStage
            ref={stage}
            flavor="strawberry"
            interactive={false}
            autoRotate={false}
            startPoured
            boxFit={1.08}
            className="absolute inset-0"
            label={step === LAST ? `3D pink box holding ${size} donuts` : `3D donut at step ${step + 1}: ${STEPS[Math.min(step, LAST - 1)].title}`}
            fallback={<DonutArt paletteId="strawberry" fill className="!absolute inset-[12%]" />}
          />
        </div>

        {/* Steps */}
        <ol className="relative z-10 lg:pt-[30svh]">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              aria-current={step === i ? "step" : undefined}
              className={cn(
                "flex min-h-[60svh] flex-col justify-end border-l-2 py-10 pl-4 transition-[opacity,border-color] duration-500 sm:pl-10 lg:min-h-[70svh] lg:justify-center",
                step === i ? "border-secondary opacity-100" : "border-border opacity-45",
              )}
            >
              <div className="rounded-3xl bg-surface/85 p-5 shadow-shadow-card backdrop-blur-sm lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none">
                <span className="font-display text-6xl leading-none text-secondary">{i + 1}</span>
                <h3 className="mt-4 font-display text-3xl sm:text-4xl">{s.title}</h3>
                <p className="mt-3 max-w-md text-lg leading-relaxed text-foreground/75">{s.body}</p>
                <p className="mt-4 text-sm font-semibold text-accent">{s.meta}</p>
              </div>
            </li>
          ))}

          {/* Final step: into the box, choose a size */}
          <li
            aria-current={step === LAST ? "step" : undefined}
            className={cn(
              "flex min-h-[80svh] flex-col justify-end border-l-2 py-10 pl-4 transition-[opacity,border-color] duration-500 sm:pl-10 lg:min-h-[100svh] lg:justify-center",
              step === LAST ? "border-secondary opacity-100" : "border-border opacity-45",
            )}
          >
            <div className="rounded-3xl bg-surface/90 p-5 shadow-shadow-card backdrop-blur-sm lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none">
              <span className="hidden font-display text-6xl leading-none text-secondary sm:block">5</span>
              <h3 id="box-title" className="font-display text-3xl sm:mt-4 sm:text-4xl">
                <span className="text-secondary sm:hidden">5. </span>Into the box
              </h3>
              <p className="mt-3 hidden max-w-md text-lg leading-relaxed text-foreground/75 sm:block">
                Pick a box, then choose every donut that goes in it. We pack it the same morning, and the box is free.
              </p>

              <fieldset className="mt-4 sm:mt-7">
                <legend className="mb-3 font-semibold">How many?</legend>
                <div className="inline-flex rounded-full bg-surface p-1 shadow-shadow-card ring-1 ring-border">
                  {SIZES.map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={n === size}
                      aria-label={`${n} pieces`}
                      onClick={() => pickSize(n)}
                      className={cn(
                        "relative min-w-[4.5rem] whitespace-nowrap rounded-full px-4 py-3 text-base font-semibold transition-colors sm:px-5",
                        n === size ? "text-background" : "text-foreground/70 hover:text-foreground",
                      )}
                    >
                      {n === size && (
                        <motion.span layoutId="box-size" className="absolute inset-0 rounded-full bg-foreground" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                      )}
                      <span className="relative">
                        {n}
                        <span className="hidden sm:inline"> pieces</span>
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <p className="mt-4 text-foreground/80 sm:mt-5" aria-live="polite">
                A box of {size} starts at <span className="font-bold tabular-nums text-foreground">{formatPrice(CHEAPEST * size)}</span>. You pay only for the donuts you choose.
              </p>

              <Link
                href="/build-a-box"
                onClick={() => setBoxSize(size)}
                className="mt-5 inline-flex h-14 items-center rounded-full bg-secondary sm:mt-7 px-8 text-base font-semibold text-white shadow-shadow-pop transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                Fill a box of {size}
              </Link>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
