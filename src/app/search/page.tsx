"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X, Sparkles, Star, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Price } from "@/components/ui/Price";
import { Rating } from "@/components/ui/Rating";
import { DonutArt } from "@/components/ui/DonutArt";
import { searchProducts, trendingProducts, featuredProducts } from "@/data/products";
import { useSearchStore } from "@/store/search";
import { useUIStore } from "@/store/ui";
import type { Product } from "@/types";

export default function SearchPage() {
  const router = useRouter();
  const { query, recentSearches: recent, setQuery, addRecent, clearRecent } = useSearchStore();
  const { addToast } = useUIStore();

  const [localQuery, setLocalQuery] = useState(query);
  const [showResults, setShowResults] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = searchProducts(localQuery);
  const suggestions = recent.slice(0, 8);

  useEffect(() => {
    setLocalQuery(query);
  }, [query]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localQuery.trim()) {
        setIsLoading(true);
        setTimeout(() => setIsLoading(false), 200);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [localQuery]);

  const handleSearch = (term: string) => {
    setQuery(term);
    setShowResults(false);
    addRecent(term);
    router.push(`/search?q=${encodeURIComponent(term)}`);
  };

  const handleSuggestionClick = (term: string) => {
    setQuery(term);
    addRecent(term);
    router.push(`/product/${term.toLowerCase().replace(/\\s+/g, "-")}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setShowResults(false);
      inputRef.current?.blur();
    }
  };

  const clearQuery = () => {
    setQuery("");
    setLocalQuery("");
    inputRef.current?.focus();
  };

  return (
    <div className="min-h-screen py-16 px-4">
      <div className="mx-auto max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-4xl font-semibold text-foreground text-center mb-2">Search</h1>
          <p className="text-muted text-center mb-8">Find your perfect cosmic treat</p>

          <div className="relative">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch(localQuery);
              }}
            >
              <div className="relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={localQuery}
                  onChange={(e) => setLocalQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onFocus={() => localQuery.trim() && setShowResults(true)}
                  placeholder="Search for donuts, flavors, ingredients..."
                  className="w-full h-14 pl-12 pr-12 rounded-2xl bg-surface border-2 border-border text-lg text-foreground placeholder:text-muted focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all"
                  aria-label="Search"
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted" />
                {localQuery && (
                  <button
                    type="button"
                    onClick={clearQuery}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-lg text-muted hover:text-foreground hover:bg-background transition-colors"
                    aria-label="Clear search"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>
            </form>

            <AnimatePresence>
              {showResults && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full left-0 right-0 z-50 mt-2 bg-surface border border-border rounded-xl shadow-shadow-float overflow-hidden"
                >
                  {isLoading && (
                    <div className="p-6 space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex gap-3">
                          <div className="h-16 w-16 rounded-xl bg-elevated animate-shimmer" />
                          <div className="flex-1 space-y-2">
                            <div className="h-4 w-3/4 rounded bg-elevated animate-shimmer" />
                            <div className="h-3 w-1/2 rounded bg-elevated animate-shimmer" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {suggestions.length > 0 && !isLoading && (
                    <div className="p-3 border-b border-border">
                      <p className="px-3 py-2 text-xs font-semibold text-muted uppercase tracking-wider">Recent Searches</p>
                      <div className="grid gap-1">
                        {suggestions.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => handleSuggestionClick(term)}
                            className="flex items-center gap-3 px-3 py-2 text-left text-sm text-muted hover:text-foreground hover:bg-background rounded-lg transition-colors"
                          >
                            <Search className="h-4.5 w-4.5 flex-shrink-0" />
                            <span>{term}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {!isLoading && suggestions.length === 0 && localQuery.trim() && (
                    <div className="p-6 text-center">
                      <p className="text-muted">No recent searches</p>
                    </div>
                  )}

                  {results.length > 0 && (
                    <div className="max-h-96 overflow-y-auto">
                      <p className="px-3 py-2 text-xs font-semibold text-muted uppercase tracking-wider">Results ({results.length})</p>
                      <div className="divide-y divide-border">
                        {results.slice(0, 10).map((product) => (
                          <Link
                            key={product.id}
                            href={`/product/${product.slug}`}
                            onClick={() => setShowResults(false)}
                            className="flex items-center gap-3 px-3 py-3 text-left hover:bg-background transition-colors"
                          >
                            <DonutArt paletteId={product.images[0]} size={48} animated={false} />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-foreground truncate">{product.name}</p>
                              <p className="text-xs text-muted truncate">{product.shortDescription}</p>
                            </div>
                            <Price amount={product.price} size="sm" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {results.length === 0 && localQuery.trim() && !isLoading && (
                    <div className="p-6 text-center">
                      <p className="text-muted">No results for "{localQuery}"</p>
                      <p className="text-xs text-muted mt-2">Try checking for typos or using different keywords</p>
                    </div>
                  )}

                  {results.length === 0 && !localQuery.trim() && (
                    <div className="p-4 space-y-4 border-t border-border">
                      <div>
                        <p className="px-3 py-2 text-xs font-semibold text-muted uppercase tracking-wider">Popular Searches</p>
                        <div className="flex flex-wrap gap-2 px-3">
                          {["galaxy", "chocolate", "vegan", "cream", "seasonal"].map((term) => (
                            <button
                              key={term}
                              type="button"
                              onClick={() => handleSearch(term)}
                              className="px-3 py-1.5 text-sm font-medium rounded-full bg-elevated border border-border text-muted hover:bg-surface hover:border-primary/50 hover:text-foreground transition-colors"
                            >
                              {term}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}