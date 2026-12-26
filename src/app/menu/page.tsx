"use client";

import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Filter, X, Grid, List, ChevronDown, Tag, Sparkles, Star, Leaf, Award } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "@/components/products/ProductCard";
import { PRODUCTS, searchProducts } from "@/data/products";
import { CATEGORIES } from "@/data/categories";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { useUIStore } from "@/store/ui";

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "popular", label: "Popular" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Highest Rated" },
];

const DIETARY_FILTERS = ["Vegan", "Vegetarian", "Gluten Free", "Nut Free", "Halal", "Low Sugar"];

export default function MenuPage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedDietary, setSelectedDietary] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("featured");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 150]);
  const [showFilters, setShowFilters] = useState(false);
  const { addItem, getItemCount } = useCartStore();
  const { toggle: toggleWishlist, has } = useWishlistStore();
  const { addToast } = useUIStore();

  const filteredProducts = useMemo(() => {
    let result = [...PRODUCTS];

    if (query.trim()) {
      result = searchProducts(query);
    }

    if (selectedCategory !== "all") {
      result = result.filter((p) => p.category === selectedCategory);
    }

    if (selectedDietary.length > 0) {
      result = result.filter((p) => selectedDietary.every((tag) => p.tags.includes(tag as any)));
    }

    if (priceRange[0] > 0 || priceRange[1] < 150) {
      result = result.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1]);
    }

    switch (sortBy) {
      case "popular":
        result.sort((a, b) => b.orders - a.orders);
        break;
      case "newest":
        result.sort((a, b) => (b.new === a.new ? 0 : b.new ? 1 : -1));
        break;
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        result.sort((a, b) => (b.featured === a.featured ? 0 : b.featured ? 1 : -1));
    }

    return result;
  }, [query, selectedCategory, selectedDietary, sortBy, priceRange]);

  const hasActiveFilters = selectedCategory !== "all" || selectedDietary.length > 0 || priceRange[0] > 0 || priceRange[1] < 150;

  const clearFilters = () => {
    setSelectedCategory("all");
    setSelectedDietary([]);
    setPriceRange([0, 150]);
  };

  const handleQuickAdd = (product: any) => {
    addItem(product.id, 1, { size: "regular", glaze: product.variants.find((v: any) => v.id === "glaze")?.options.find((o: any) => o.priceAdjustment === 0)?.id, filling: "none", toppings: "plain" });
    addToast({ type: "success", title: `${product.name} added to your bag` });
  };

  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-foreground">Menu</h1>
          <p className="text-muted mt-2">Explore our cosmic collection of hand-crafted donuts</p>
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-64 flex-shrink-0">
            <div className="sticky top-24 space-y-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search donuts…"
                    className="w-full h-10 pl-10 pr-4 rounded-xl bg-surface border border-border text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent"
                  />
                </div>
              </div>

              <Button variant="outline" className="w-full justify-between" onClick={() => setShowFilters(!showFilters)}>
                <Filter className="h-4 w-4 mr-2" />
                <span>Filters</span>
                {hasActiveFilters && <Badge variant="info" size="sm">Active</Badge>}
              </Button>

              <AnimatePresence>
                {showFilters && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Category</label>
                      <Select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        options={[{ value: "all", label: "All Categories" }, ...CATEGORIES.map((c) => ({ value: c.slug, label: `${c.emoji} ${c.name} (${c.count})` }))]}
                        placeholder="All Categories"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Dietary</label>
                      <div className="space-y-2">
                        {DIETARY_FILTERS.map((tag) => (
                          <label key={tag} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={selectedDietary.includes(tag)}
                              onChange={(e) => setSelectedDietary(e.target.checked ? [...selectedDietary, tag] : selectedDietary.filter((t) => t !== tag))}
                              className="h-4 w-4 rounded border-border text-accent focus:ring-2 focus:ring-accent/50"
                            />
                            <span className="text-sm text-muted">{tag}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Price Range: ₱{priceRange[0]} – ₱{priceRange[1]}</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="0"
                          max="150"
                          value={priceRange[0]}
                          onChange={(e) => setPriceRange([Math.min(Number(e.target.value), priceRange[1]), priceRange[1]])}
                          className="flex-1 h-2 bg-elevated rounded-lg appearance-none accent-accent"
                        />
                        <input
                          type="range"
                          min="0"
                          max="150"
                          value={priceRange[1]}
                          onChange={(e) => setPriceRange([priceRange[0], Math.max(Number(e.target.value), priceRange[0])])}
                          className="flex-1 h-2 bg-elevated rounded-lg appearance-none accent-accent"
                        />
                      </div>
                    </div>

                    {hasActiveFilters && (
                      <Button variant="ghost" size="sm" className="w-full" onClick={clearFilters}>
                        <X className="h-3.5 w-3.5 mr-2" />
                        Clear all filters
                      </Button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </aside>

          <main className="flex-1">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted">{filteredProducts.length} donuts</span>
                {hasActiveFilters && (
                  <Badge variant="info" size="sm" className="ml-2">Filtered</Badge>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)} options={SORT_OPTIONS} placeholder="Sort by" className="w-48" />
                <div className="flex border border-border rounded-xl overflow-hidden">
                  <button onClick={() => setViewMode("grid")} className={cn("p-2 transition-colors", viewMode === "grid" ? "bg-primary text-primary-foreground" : "text-muted hover:text-foreground")} aria-label="Grid view">
                    <Grid className="h-4.5 w-4.5" />
                  </button>
                  <button onClick={() => setViewMode("list")} className={cn("p-2 transition-colors", viewMode === "list" ? "bg-primary text-primary-foreground" : "text-muted hover:text-foreground")} aria-label="List view">
                    <List className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted/20">
                  <Search className="h-8 w-8 text-muted" />
                </div>
                <h2 className="font-display text-2xl font-semibold text-foreground mb-2">No donuts found</h2>
                <p className="text-muted mb-6">Try adjusting your search or filters</p>
                <Button variant="outline" onClick={clearFilters}>Clear Filters</Button>
              </motion.div>
            ) : (
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={viewMode}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className={cn(viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" : "space-y-3")}
                >
                  {filteredProducts.map((product, i) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      variant={viewMode === "list" ? "compact" : "default"}
                      onQuickAdd={handleQuickAdd}
                    />
                  ))}
                </motion.div>
              </AnimatePresence>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}