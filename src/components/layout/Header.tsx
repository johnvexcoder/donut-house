"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Menu, X, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/cn";
import { useCartStore } from "@/store/cart";
import { useUIStore } from "@/store/ui";
import { CommandSearch } from "@/components/layout/CommandSearch";

const NAV_LINKS = [
  { href: "/menu", label: "Menu" },
  { href: "/build-a-box", label: "Build a box" },
  { href: "/collections", label: "Collections" },
  { href: "/deals", label: "Deals" },
  { href: "/about", label: "Our story" },
];

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <svg viewBox="0 0 40 40" className="h-8 w-8 flex-shrink-0" aria-hidden="true">
        <ellipse cx="20" cy="22" rx="18" ry="13" fill="#c9823f" />
        <ellipse cx="20" cy="19.5" rx="17" ry="11.5" fill="var(--secondary)" />
        <path d="M5 21c2 3 4 2 5 5M33 24c1-2 3-2 2-5M14 29c1-2 2-2 3-1" stroke="var(--secondary)" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="20" cy="19.5" rx="6" ry="3.6" fill="#7a3a1c" />
        <ellipse cx="20" cy="18.6" rx="6" ry="3.2" fill="var(--background)" />
        <rect x="9" y="13" width="4" height="1.6" rx=".8" fill="#fff" transform="rotate(-25 11 14)" />
        <rect x="27" y="12" width="4" height="1.6" rx=".8" fill="#ffd166" transform="rotate(20 29 13)" />
        <rect x="29" y="21" width="4" height="1.6" rx=".8" fill="#6fe0ff" transform="rotate(-10 31 22)" />
        <rect x="11" y="23" width="4" height="1.6" rx=".8" fill="#fff" transform="rotate(15 13 24)" />
      </svg>
      <span className="font-display text-[1.4rem] leading-none text-foreground">Donut House</span>
    </span>
  );
}

export function Header() {
  const pathname = usePathname();
  const toggleCart = useCartStore((s) => s.toggle);
  const itemCount = useCartStore((s) => s.items.filter((i) => !i.savedForLater).reduce((n, i) => n + i.qty, 0));
  const { openCommandSearch, closeCommandSearch } = useUIStore();

  const [scrolled, setScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  // The bag count comes from localStorage, so only show it after hydration.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    const raf = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openCommandSearch();
      }
      if (e.key === "Escape") {
        closeCommandSearch();
        setMobileNavOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openCommandSearch, closeCommandSearch]);

  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + "/");

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-foreground focus:px-4 focus:py-2 focus:text-background"
      >
        Skip to content
      </a>
      <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5">
        <div
          className={cn(
            "mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 rounded-full pl-4 pr-2 transition-[background-color,box-shadow,border-color] duration-300 sm:pl-5",
            "border",
            scrolled || mobileNavOpen
              ? "glass border-border shadow-[0_10px_30px_-18px_rgba(122,38,62,0.45)]"
              : "border-transparent bg-transparent",
          )}
        >
          <Link href="/" aria-label="Donut House home" className="rounded-full">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "relative whitespace-nowrap rounded-full px-3.5 py-2 text-[0.95rem] font-medium transition-colors",
                  isActive(link.href) ? "text-foreground" : "text-foreground/70 hover:text-foreground",
                )}
              >
                {isActive(link.href) && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-surface shadow-sm" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                )}
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={openCommandSearch}
              className="hidden h-10 items-center gap-2 rounded-full px-3.5 text-sm text-foreground/70 transition-colors hover:bg-surface hover:text-foreground sm:flex"
              aria-label="Search the menu"
            >
              <Search className="h-4 w-4" />
              <span>Search</span>
              <kbd className="hidden rounded-md border border-border bg-surface px-1.5 py-0.5 text-[11px] font-medium text-muted md:inline">Ctrl K</kbd>
            </button>
            <button
              type="button"
              onClick={openCommandSearch}
              className="flex h-10 w-10 items-center justify-center rounded-full text-foreground/80 hover:bg-surface sm:hidden"
              aria-label="Search the menu"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => toggleCart()}
              className="relative flex h-10 items-center gap-2 rounded-full bg-foreground pl-3.5 pr-4 text-sm font-semibold text-background transition-transform active:scale-95"
              aria-label={`Open bag, ${mounted ? itemCount : 0} items`}
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="tabular-nums">{mounted ? itemCount : 0}</span>
            </button>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full text-foreground hover:bg-surface lg:hidden"
              onClick={() => setMobileNavOpen((o) => !o)}
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-nav"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileNavOpen && (
            <motion.nav
              id="mobile-nav"
              aria-label="Main"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="glass mx-auto mt-2 max-w-7xl origin-top overflow-hidden rounded-[1.75rem] border border-border p-2 shadow-[0_20px_40px_-20px_rgba(122,38,62,0.5)] lg:hidden"
            >
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  onClick={() => setMobileNavOpen(false)}
                  className={cn(
                    "block rounded-2xl px-4 py-3 font-display text-2xl transition-colors",
                    isActive(link.href) ? "bg-surface text-secondary" : "text-foreground hover:bg-surface",
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/stores" onClick={() => setMobileNavOpen(false)} className="block rounded-2xl px-4 py-3 text-base font-medium text-muted hover:bg-surface hover:text-foreground">
                Find a store
              </Link>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <CommandSearch />
    </>
  );
}
