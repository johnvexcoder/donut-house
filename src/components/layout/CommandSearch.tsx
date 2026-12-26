"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Command, Sparkles, ChevronRight, Star, Tag, Heart, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { Badge } from "@/components/ui/Badge";
import { DonutArt } from "@/components/ui/DonutArt";
import { formatPrice } from "@/lib/format";
import { useUIStore } from "@/store/ui";
import { useSearchStore } from "@/store/search";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { getProductById, searchProducts } from "@/data/products";
import type { Product } from "@/types";

const QUICK_LINKS = [
  { href: "/menu", label: "Browse Menu", icon: Sparkles, description: "All our donuts and boxes" },
  { href: "/build-a-box", label: "Build a Box", icon: ShoppingBag, description: "Create your perfect dozen" },
  { href: "/collections", label: "Collections", icon: Tag, description: "Curated themed selections" },
  { href: "/deals", label: "Deals & Promos", icon: Star, description: "Special offers and bundles" },
  { href: "/about", label: "Our Story", icon: Heart, description: "How Donut House began" },
];

export function CommandSearch() {
  const { commandSearchOpen, closeCommandSearch } = useUIStore();
  const { query, setQuery, isLoading, results, suggestions, recentSearches, trendingSearches, isOpen: searchOpen, close: closeSearch, loadRecent, loadTrending, addRecent } = useSearchStore();
  const { has, toggle: toggleWishlist } = useWishlistStore();
  const { addItem, getItemCount } = useCartStore();
  const { addToast } = useUIStore();

  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [activeSection, setActiveSection] = useState<"results" | "links" | "recent" | "trending">("results");

  useEffect(() => {
    if (commandSearchOpen) {
      inputRef.current?.focus();
      loadRecent();
      loadTrending();
    }
  }, [commandSearchOpen, loadRecent, loadTrending]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!commandSearchOpen) return;

      const sections: ("results" | "links" | "recent" | "trending")[] = ["results", "links", "recent", "trending"];
      const currentSectionItems = getSectionItems();

      if (e.key === "Escape") {
        closeCommandSearch();
        return;
      }

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, currentSectionItems.length - 1));
      }

      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, -1));
      }

      if (e.key === "Enter" && selectedIndex >= 0) {
        e.preventDefault();
        const item = currentSectionItems[selectedIndex];
        if (item?.onSelect) item.onSelect();
      }

      if (e.key === "Tab") {
        e.preventDefault();
        const currentIdx = sections.indexOf(activeSection);
        const nextIdx = (currentIdx + 1) % sections.length;
        setActiveSection(sections[nextIdx]);
        setSelectedIndex(-1);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [commandSearchOpen, activeSection, closeCommandSearch]);

  const getSectionItems = () => {
    switch (activeSection) {
      case "results":
        return results.map((p: Product) => ({
          type: "product" as const,
          product: p,
          onSelect: () => {
            addRecent(p.name);
            closeCommandSearch();
            window.location.href = `/product/${p.slug}`;
          },
        }));
      case "links":
        return QUICK_LINKS.map((link) => ({
          type: "link" as const,
          link,
          onSelect: () => { closeCommandSearch(); window.location.href = link.href; },
        }));
      case "recent":
        return recentSearches.map((term) => ({
          type: "recent" as const,
          term,
          onSelect: () => { setQuery(term); addRecent(term); },
        }));
      case "trending":
        return trendingSearches.map((term) => ({
          type: "trending" as const,
          term,
          onSelect: () => { setQuery(term); addRecent(term); },
        }));
      default:
        return [];
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      addRecent(query);
      if (results.length > 0) {
        window.location.href = `/product/${results[0].slug}`;
      } else {
        closeCommandSearch();
        window.location.href = `/search?q=${encodeURIComponent(query)}`;
      }
    }
  };

  const handleQuickAdd = (product: Product) => {
    const defaultGlaze = product.variants.find((v) => v.id === "glaze")?.options.find((o) => o.priceAdjustment === 0)?.id ?? "regular";
    addItem(product.id, 1, { size: "regular", glaze: defaultGlaze, filling: "none", toppings: "plain" });
    addToast({ type: "success", title: `${product.name} added to your bag` });
  };

  if (!commandSearchOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm"
        onClick={closeCommandSearch}
        aria-hidden="true"
      />
      <motion.div
        initial={{ opacity: 0, y: -50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -50, scale: 0.95 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed top-1/4 left-1/2 -translate-x-1/2 z-[100] w-full max-w-2xl rounded-2xl bg-surface border border-border shadow-shadow-float overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Command search"
      >
        <div className="flex items-center gap-3 p-4 border-b border-border">
          <div className="relative flex-1">
            <Command className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted" aria-hidden="true" />
            <kbd className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 rounded bg-elevated px-2 py-0.5 text-xs font-medium text-muted border border-border">
              <span>⌘</span>K
            </kbd>
            <form onSubmit={handleSubmit}>
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search donuts, boxes, deals… or type a command"
                className="w-full h-12 pl-12 pr-12 rounded-xl bg-elevated border border-border text-lg text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent"
                autoComplete="off"
                aria-label="Command search"
              />
            </form>
          </div>
          <button onClick={closeCommandSearch} className="flex h-12 w-12 items-center justify-center rounded-xl text-muted hover:text-foreground hover:bg-background transition-colors" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {query.trim() ? (
            <>
              {results.length > 0 && (
                <section aria-labelledby="results-heading">
                  <h3 id="results-heading" className="px-2 text-xs font-semibold text-muted uppercase tracking-wider mb-2">Products</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {results.slice(0, 6).map((product, i) => {
                      const isFav = has(product.id);
                      const isSelected = activeSection === "results" && selectedIndex === i;
                      return (
                        <motion.button
                          key={product.id}
                          type="button"
                          onClick={() => { addRecent(product.name); closeCommandSearch(); window.location.href = `/product/${product.slug}`; }}
                          className={cn(
                            "relative flex flex-col gap-2 p-3 rounded-xl text-left transition-all",
                            "bg-elevated border",
                            isSelected ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-border hover:border-primary/50",
                          )}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="flex items-center justify-between">
                            <DonutArt paletteId={product.images[0] ?? "vanilla"} size={48} animated={false} />
                            <div className="flex items-center gap-1.5">
                              <Price amount={product.price} size="sm" />
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); handleQuickAdd(product); }}
                                className={cn("flex h-7 w-7 items-center justify-center rounded-lg transition-colors", isFav ? "bg-error/10 text-error" : "bg-background/50 text-muted hover:text-error hover:bg-error/10")}
                                aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
                              >
                                <Heart className={cn("h-4 w-4", isFav && "fill-current")} />
                              </button>
                            </div>
                          </div>
                          <h4 className="font-medium text-foreground line-clamp-1">{product.name}</h4>
                          <p className="text-xs text-muted line-clamp-1">{product.shortDescription}</p>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {product.vegan && <Badge variant="vegan" size="sm" dot>Vegan</Badge>}
                            {product.tags.slice(0, 1).map((t) => <Badge key={t} variant="default" size="sm">{t}</Badge>)}
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </section>
              )}

              <section aria-labelledby="links-heading">
                <h3 id="links-heading" className="px-2 text-xs font-semibold text-muted uppercase tracking-wider mb-2">Quick Links</h3>
                <div className="grid gap-1.5">
                  {QUICK_LINKS.map((link, i) => {
                    const isSelected = activeSection === "links" && selectedIndex === i;
                    return (
                      <motion.button
                        key={link.href}
                        type="button"
                        onClick={() => { closeCommandSearch(); window.location.href = link.href; }}
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-xl text-left transition-all",
                          "bg-elevated border",
                          isSelected ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-border hover:border-primary/50",
                        )}
                        whileTap={{ scale: 0.98 }}
                      >
                        <span className={cn("flex h-10 w-10 items-center justify-center rounded-lg", isSelected ? "bg-primary/20 text-primary" : "bg-background/50 text-muted")}>
                          <link.icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="flex-1">
                          <p className="font-medium text-foreground">{link.label}</p>
                          <p className="text-xs text-muted">{link.description}</p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted" />
                      </motion.button>
                    );
                  })}
                </div>
              </section>

              {recentSearches.length > 0 && (
                <section aria-labelledby="recent-heading">
                  <h3 id="recent-heading" className="px-2 text-xs font-semibold text-muted uppercase tracking-wider mb-2">Recent Searches</h3>
                  <div className="grid gap-1.5">
                    {recentSearches.slice(0, 5).map((term, i) => {
                      const isSelected = activeSection === "recent" && selectedIndex === i;
                      return (
                        <motion.button
                          key={term}
                          type="button"
                          onClick={() => { setQuery(term); addRecent(term); }}
                          className={cn(
                            "flex items-center gap-3 p-3 rounded-xl text-left transition-all",
                            "bg-elevated border",
                            isSelected ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-border hover:border-primary/50",
                          )}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Search className="h-5 w-5 text-muted flex-shrink-0" />
                          <span className="font-medium text-foreground">{term}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </section>
              )}

              {trendingSearches.length > 0 && (
                <section aria-labelledby="trending-heading">
                  <h3 id="trending-heading" className="px-2 text-xs font-semibold text-muted uppercase tracking-wider mb-2">Trending Now</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {trendingSearches.slice(0, 8).map((term, i) => {
                      const isSelected = activeSection === "trending" && selectedIndex === i;
                      return (
                        <motion.button
                          key={term}
                          type="button"
                          onClick={() => { setQuery(term); addRecent(term); }}
                          className={cn(
                            "px-3 py-1.5 rounded-full text-sm font-medium transition-all",
                            isSelected ? "bg-primary text-primary-foreground ring-2 ring-primary/20" : "bg-elevated border border-border text-muted hover:bg-surface hover:border-primary/50 hover:text-foreground",
                          )}
                          whileTap={{ scale: 0.95 }}
                        >
                          {term}
                        </motion.button>
                      );
                    })}
                  </div>
                </section>
              )}

              {query.trim() && results.length === 0 && recentSearches.length === 0 && (
                <div className="text-center py-8 text-muted">
                  <Search className="h-10 w-10 mx-auto mb-3 opacity-50" />
                  <p>No results for "{query}"</p>
                  <p className="text-sm mt-1">Try a different search or browse our <Link href="/menu" className="text-primary hover:underline">full menu</Link></p>
                </div>
              )}
            </>
          ) : (
            <>
              <section aria-labelledby="links-heading">
                <h3 id="links-heading" className="px-2 text-xs font-semibold text-muted uppercase tracking-wider mb-2">Quick Links</h3>
                <div className="grid gap-1.5">
                  {QUICK_LINKS.map((link, i) => {
                    const isSelected = activeSection === "links" && selectedIndex === i;
                    return (
                      <motion.button
                        key={link.href}
                        type="button"
                        onClick={() => { closeCommandSearch(); window.location.href = link.href; }}
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-xl text-left transition-all",
                          "bg-elevated border",
                          isSelected ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-border hover:border-primary/50",
                        )}
                        whileTap={{ scale: 0.98 }}
                      >
                        <span className={cn("flex h-10 w-10 items-center justify-center rounded-lg", isSelected ? "bg-primary/20 text-primary" : "bg-background/50 text-muted")}>
                          <link.icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="flex-1">
                          <p className="font-medium text-foreground">{link.label}</p>
                          <p className="text-xs text-muted">{link.description}</p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted" />
                      </motion.button>
                    );
                  })}
                </div>
              </section>

              {trendingSearches.length > 0 && (
                <section aria-labelledby="trending-heading">
                  <h3 id="trending-heading" className="px-2 text-xs font-semibold text-muted uppercase tracking-wider mb-2">Trending Searches</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {trendingSearches.slice(0, 10).map((term, i) => {
                      const isSelected = activeSection === "trending" && selectedIndex === i;
                      return (
                        <motion.button
                          key={term}
                          type="button"
                          onClick={() => { setQuery(term); addRecent(term); }}
                          className={cn(
                            "px-3 py-1.5 rounded-full text-sm font-medium transition-all",
                            isSelected ? "bg-primary text-primary-foreground ring-2 ring-primary/20" : "bg-elevated border border-border text-muted hover:bg-surface hover:border-primary/50 hover:text-foreground",
                          )}
                          whileTap={{ scale: 0.95 }}
                        >
                          {term}
                        </motion.button>
                      );
                    })}
                  </div>
                </section>
              )}

              <div className="border-t border-border pt-3">
                <p className="text-center text-xs text-muted flex items-center justify-center gap-2">
                  <kbd className="px-2 py-0.5 rounded bg-elevated border border-border text-[10px] font-mono">⌘K</kbd>
                  <span>Open command search anywhere</span>
                </p>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}