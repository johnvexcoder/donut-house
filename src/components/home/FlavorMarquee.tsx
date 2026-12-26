"use client";

import { DonutArt } from "@/components/ui/DonutArt";

const ITEMS = [
  ["Galaxy glaze", "galaxy"],
  ["Ube twilight", "ube"],
  ["Salted caramel", "caramel"],
  ["Matcha moon", "matcha"],
  ["Strawberry", "strawberry"],
  ["Cookies & cream", "cookies"],
  ["Mango", "mango"],
  ["Dark chocolate", "chocolate"],
] as const;

/** A slow ribbon of today's flavors, like the menu board above the counter. */
export function FlavorMarquee() {
  const row = (hidden: boolean) => (
    <ul className="flex flex-shrink-0 items-center" aria-hidden={hidden || undefined}>
      {ITEMS.map(([name, palette]) => (
        <li key={name} className="flex items-center gap-4 pr-10">
          <DonutArt paletteId={palette} size={52} />
          <span className="whitespace-nowrap font-display text-3xl text-foreground sm:text-4xl">{name}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label="Flavors on today's menu" className="overflow-hidden border-y border-box-deep/60 bg-surface py-5">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
