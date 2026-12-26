"use client";

import Link from "next/link";
import { Logo } from "@/components/layout/Header";
import { STORES } from "@/data/content";

const COLUMNS = [
  {
    title: "Order",
    links: [
      { label: "Full menu", href: "/menu" },
      { label: "Build a box", href: "/build-a-box" },
      { label: "Collections", href: "/collections" },
      { label: "Deals", href: "/deals" },
      { label: "Search", href: "/search" },
    ],
  },
  {
    title: "Visit",
    links: [
      { label: "Find a store", href: "/stores" },
      { label: "Our story", href: "/about" },
      { label: "Questions", href: "/faq" },
      { label: "Contact us", href: "/contact" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden bg-box text-foreground">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-5 leading-relaxed text-foreground/70">
              Brioche donuts proofed for 18 hours, fried in small batches and glazed by hand in Metro Manila. Delivered until 11 PM.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="font-display text-xl text-secondary">{col.title}</h2>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-foreground/75 transition-colors hover:text-secondary">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h2 className="font-display text-xl text-secondary">Shops</h2>
            <ul className="mt-4 space-y-3">
              {STORES.slice(0, 3).map((s) => (
                <li key={s.id} className="leading-snug">
                  <span className="block font-medium text-foreground">{s.area}</span>
                  <span className="text-sm text-foreground/60">{s.hours.replace("·", "")}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="pointer-events-none mt-16 select-none whitespace-nowrap text-center font-display text-[18vw] leading-[0.8] text-box-deep lg:text-[13.5rem]"
        >
          Donut House
        </p>

        <div className="mt-8 flex flex-col gap-3 border-t border-box-deep pt-6 text-sm text-foreground/60 md:flex-row md:items-center md:justify-between">
          <p>© 2026 J0hnvexcoder. Built through curiosity, experimentation, and a constant drive to improve.</p>
          <p>Portfolio demo: no real orders or payments are processed.</p>
        </div>
      </div>
    </footer>
  );
}
