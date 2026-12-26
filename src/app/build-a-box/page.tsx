"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus, Trash2, Shuffle, Sparkles, Dices, CheckCircle, X, Heart, ShoppingBag, ArrowRight, Box, Search, Gift } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Price } from "@/components/ui/Price";
import { DonutArt } from "@/components/ui/DonutArt";
import { formatPrice } from "@/lib/format";
import { PRODUCTS, getProductById } from "@/data/products";
import { useBoxBuilderStore } from "@/store/boxBuilder";
import type { BoxSize } from "@/store/boxBuilder";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { useUIStore } from "@/store/ui";
import type { CartOptions } from "@/types";

const BOX_SIZES = [
  { size: 4, label: "Box of 4", price: 0, description: "Perfect for a taste test" },
  { size: 6, label: "Box of 6", price: 0, description: "Share with a friend" },
  { size: 8, label: "Box of 8", price: 0, description: "Great for the office" },
  { size: 12, label: "Box of 12", price: 0, description: "Our most popular size" },
  { size: 24, label: "Box of 24", price: 0, description: "For serious donut lovers" },
];

const STEP_CONFIG = [
  { id: "size", label: "Choose Size", icon: Box },
  { id: "pick", label: "Pick Donuts", icon: Sparkles },
  { id: "customize", label: "Customize", icon: Gift },
  { id: "review", label: "Review", icon: CheckCircle },
] as const;

const FEATURED_FOR_BOX = [
  "galaxy-glaze",
  "strawberry-nebula",
  "midnight-cocoa",
  "vanilla-orbit",
  "salted-caramel-eclipse",
  "pistachio-matrix",
  "raspberry-nova",
  "cookies-cream-reactor",
  "matcha-moon",
  "blueberry-stardust",
  "cinnamon-comet",
  "hazelnut-meteor",
  "creme-brulee-halo",
  "mango-solar-flare",
  "dark-chocolate-void",
  "birthday-supernova",
  "ube-twilight",
  "lemon-drop-quasar",
  "smore-impact-crater",
  "maple-bourbon-years",
  "coconut-orbit-ring",
  "peach-glaze-prism",
  "boston-cream-tunnel",
  "double-chocolate-quark",
  "cherry-cola-comet",
  "lavender-rock-candy",
  "marshmallow-orbit",
  "berry-berry-meteor",
  "espresso-comet",
];

export default function BuildABoxPage() {
  const {
    size,
    slots,
    step,
    selectedSlotIndex,
    setSize,
    setStep,
    nextStep,
    prevStep,
    addDonut,
    removeDonut,
    updateSlotOptions,
    setSelectedSlot,
    clearBox,
    fillRemaining,
    randomize,
    getFilledCount,
    getEmptyCount,
    getTotalPrice,
    getSlotsWithProducts,
    canProceed,
    reset,
  } = useBoxBuilderStore();

  const { addItem } = useCartStore();
  const { toggle: toggleWishlist, has } = useWishlistStore();
  const { addToast, openDrawer } = useUIStore();

  const [selectedProductForSlot, setSelectedProductForSlot] = useState<string | null>(null);
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filledCount = getFilledCount();
  const emptyCount = getEmptyCount();
  const totalPrice = getTotalPrice();
  const slotsWithProducts = getSlotsWithProducts();

  const filteredProducts = useMemo(() => {
    let result = FEATURED_FOR_BOX.map((id) => getProductById(id)!).filter(Boolean);
    if (searchQuery.trim()) {
      result = result.filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.flavors.some((f) => f.toLowerCase().includes(searchQuery.toLowerCase())));
    }
    return result;
  }, [searchQuery]);

  useEffect(() => {
    reset();
  }, [reset]);

  const handleAddToBox = (productId: string) => {
    if (selectedSlotIndex !== null) {
      addDonut(productId, selectedSlotIndex);
    } else {
      addDonut(productId);
    }
    setShowProductPicker(false);
    setSelectedProductForSlot(null);
    setSearchQuery("");
    addToast({ type: "success", title: `${getProductById(productId)?.name} added to box` });
  };

  const handleRemoveFromBox = (slotIndex: number) => {
    removeDonut(slotIndex);
    addToast({ type: "info", title: "Donut removed from box" });
  };

  const handleAddToCart = () => {
    for (const slot of slotsWithProducts) {
      const product = getProductById(slot.productId!);
      if (product) {
        addItem(product.id, 1, slot.options as Record<string, string>);
      }
    }
    addToast({ type: "success", title: "Box added to your bag!", message: `${filledCount} donuts • ${formatPrice(totalPrice)}` });
    openDrawer("cart");
    reset();
  };

  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-foreground">Build Your Perfect Dozen</h1>
          <p className="text-muted mt-2">Pick a box size, choose your cosmic flavors, customize each donut, and we'll pack it beautifully</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="card-surface rounded-2xl p-4 sm:p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-semibold text-foreground">Step {STEP_CONFIG.findIndex((s) => s.id === step) + 1} of 4: {STEP_CONFIG.find((s) => s.id === step)?.label}</h2>
                <div className="flex items-center gap-1">
                  {STEP_CONFIG.map((s, i) => (
                    <div key={s.id} className="flex items-center gap-1.5">
                      <div className={cn("h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium transition-all",
                        step === s.id ? "bg-primary text-primary-foreground" :
                        STEP_CONFIG.findIndex((x) => x.id === step) > i ? "bg-success text-success-foreground" :
                        "bg-elevated border border-border text-muted")}>
                        {STEP_CONFIG.findIndex((x) => x.id === step) > i ? <CheckCircle className="h-4.5 w-4.5" /> : <s.icon className="h-4.5 w-4.5" />}
                      </div>
                      {i < STEP_CONFIG.length - 1 && <div className={cn("h-0.5 w-12 mx-1", STEP_CONFIG.findIndex((x) => x.id === step) > i ? "bg-success" : "bg-border")} />}
                    </div>
                  ))}
                </div>
              </div>

              {step === "size" && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {BOX_SIZES.map((box) => (
                    <motion.button
                      key={box.size}
                      type="button"
                      onClick={() => { setSize(box.size as BoxSize); nextStep(); }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 }}
                      className={cn(
                        "relative p-4 rounded-xl border-2 transition-all text-left",
                        size === box.size ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-border hover:border-primary/50 hover:bg-elevated",
                      )}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex h-16 w-16 items-center justify-center rounded-xl mx-auto mb-3 bg-elevated border border-border">
                        <Box className={cn("h-8 w-8", size === box.size ? "text-primary" : "text-muted")} />
                      </div>
                      <h3 className="font-semibold text-foreground text-center">{box.label}</h3>
                      <p className="text-xs text-muted text-center mt-1">{box.description}</p>
                      {size === box.size && <div className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground"><CheckCircle className="h-3.5 w-3.5" /></div>}
                    </motion.button>
                  ))}
                </div>
              )}

              {step === "pick" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">Choose your donuts ({filledCount}/{size})</h3>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={clearBox} disabled={filledCount === 0}><X className="h-3.5 w-3.5 mr-1.5" />Clear</Button>
                      <Button variant="ghost" size="sm" onClick={randomize}><Shuffle className="h-3.5 w-3.5 mr-1.5" />Randomize</Button>
                      <Button variant="ghost" size="sm" onClick={fillRemaining} disabled={emptyCount === 0}><Dices className="h-3.5 w-3.5 mr-1.5" />Fill Remaining</Button>
                    </div>
                  </div>

                  <div className="relative">
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search flavors…"
                      className="w-full h-10 pl-10 pr-4 rounded-xl bg-surface border border-border text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent"
                    />
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 max-h-96 overflow-y-auto">
                    {filteredProducts.map((product) => (
                      <motion.button
                        key={product.id}
                        type="button"
                        onClick={() => handleAddToBox(product.id)}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.02 }}
                        className="relative group p-3 rounded-xl border border-border hover:border-primary/50 hover:bg-elevated transition-colors text-left"
                        whileTap={{ scale: 0.98 }}
                      >
                        <DonutArt paletteId={product.images[0]} size={60} animated={false} className="mx-auto mb-2" />
                        <p className="font-medium text-foreground text-sm truncate">{product.name}</p>
                        <Price amount={product.price} size="sm" className="mx-auto" />
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {step === "customize" && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-foreground">Customize each donut ({filledCount}/{size})</h3>
                  <p className="text-sm text-muted">Tap a donut to customize its glaze, filling, and toppings</p>

                  {slotsWithProducts.length === 0 ? (
                    <div className="text-center py-12 text-muted">
                      <Box className="h-12 w-12 mx-auto mb-3 text-muted/50" />
                      <p>No donuts in your box yet. Go back and pick some!</p>
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {slotsWithProducts.map((slot, slotIndex) => (
                        <motion.div
                          key={slot.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.05 }}
                          className="card-surface rounded-xl p-4"
                        >
                          <div className="flex items-start justify-between gap-4 mb-3">
                            <div className="flex items-center gap-3">
                              <DonutArt paletteId={slot.product.images[0]} size={56} animated={false} />
                              <div>
                                <p className="font-medium text-foreground">{slot.product.name}</p>
                                <Price amount={slot.product.price} size="sm" />
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button onClick={() => setSelectedSlot(slotIndex)} className="p-2 rounded-lg text-muted hover:text-foreground hover:bg-background transition-colors" aria-label="Edit customization">
                                <Sparkles className="h-4.5 w-4.5" />
                              </button>
                              <button onClick={() => handleRemoveFromBox(slotIndex)} className="p-2 rounded-lg text-muted hover:text-error hover:bg-background transition-colors" aria-label="Remove from box">
                                <X className="h-4.5 w-4.5" />
                              </button>
                            </div>
                          </div>

                          {selectedSlotIndex === slotIndex && (
                            <AnimatePresence mode="wait">
                              <motion.div
                                key={slot.id}
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="space-y-4 pt-4 border-t border-border"
                              >
                                {slot.product.variants.map((group) => (
                                  <div key={group.id} className="space-y-2">
                                    <label className="block text-sm font-medium text-foreground">{group.label}</label>
                                    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={group.label}>
                                      {group.options.map((option) => {
                                        const isSelected = slot.options[group.id] === option.id;
                                        const disabled = !option.available;
                                        return (
                                          <button
                                            key={option.id}
                                            type="button"
                                            onClick={() => !disabled && updateSlotOptions(slotIndex, { [group.id]: option.id })}
                                            disabled={disabled}
                                            className={cn(
                                              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all text-sm font-medium",
                                              isSelected ? "border-primary bg-primary/5 text-primary" : disabled ? "border-muted/30 text-muted opacity-50 cursor-not-allowed" : "border-border hover:border-primary/50 hover:bg-elevated",
                                            )}
                                            aria-pressed={isSelected}
                                            aria-disabled={disabled}
                                          >
                                            {option.label}
                                            {option.priceAdjustment > 0 && <span className="ml-1 text-xs text-accent">+{formatPrice(option.priceAdjustment)}</span>}
                                            {option.lowStock && <span className="ml-1 text-xs text-warning">Low</span>}
                                            {!option.available && <span className="ml-1 text-xs text-error">Sold Out</span>}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                ))}
                              </motion.div>
                            </AnimatePresence>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {step === "review" && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-foreground">Review Your Box ({filledCount}/{size})</h3>
                  <p className="text-sm text-muted">Everything looks good? Add to bag and checkout!</p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {slotsWithProducts.map((slot) => (
                      <div key={slot.id} className="p-3 rounded-xl bg-surface border border-border">
                        <DonutArt paletteId={slot.product.images[0]} size={60} animated={false} className="mx-auto mb-2" />
                        <p className="font-medium text-foreground text-sm text-center truncate">{slot.product.name}</p>
                        <Price amount={slot.product.price} size="sm" className="mx-auto justify-center" />
                      </div>
                    ))}
                    {emptyCount > 0 && Array.from({ length: emptyCount }).map((_, i) => (
                      <div key={`empty-${i}`} className="p-3 rounded-xl bg-surface border border-border border-dashed flex items-center justify-center">
                        <Box className="h-12 w-12 text-muted/30" />
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-border pt-4 space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted">Subtotal ({filledCount} donuts)</span>
                      <Price amount={totalPrice} size="md" />
                    </div>
                    <div className="flex justify-between text-sm text-muted">
                      <span>Est. Delivery</span>
                      <span>Calculated at checkout</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border">
                <Button variant="outline" onClick={() => prevStep()} className="flex-1">
                  <ArrowRight className="h-4.5 w-4.5 mr-1.5 rotate-180" />
                  Back
                </Button>
                {step !== "review" ? (
                  <Button onClick={canProceed() ? nextStep : undefined} disabled={!canProceed()} className="flex-1">
                    Next <ArrowRight className="h-4.5 w-4.5 ml-1.5" />
                  </Button>
                ) : (
                  <Button size="lg" onClick={handleAddToCart} className="flex-1">
                    <ShoppingBag className="h-5 w-5 mr-2" />
                    Add Box to Bag — {formatPrice(totalPrice)}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="sticky top-24 space-y-6"
          >
            <div className="card-surface rounded-2xl p-5">
              <h3 className="font-semibold text-foreground mb-4">Your Box</h3>
              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Box Size</span>
                  <span className="font-medium text-foreground">{BOX_SIZES.find((b) => b.size === size)?.label}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Donuts</span>
                  <span className="font-medium text-foreground">{filledCount} / {size}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Empty Slots</span>
                  <span className="font-medium text-foreground">{emptyCount}</span>
                </div>
              </div>
              <div className="flex justify-between text-base font-semibold pt-3 border-t border-border">
                <span>Total</span>
                <Price amount={totalPrice} size="lg" />
              </div>
            </div>

            <div className="card-surface rounded-2xl p-5">
              <h3 className="font-semibold text-foreground mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start" onClick={clearBox} disabled={filledCount === 0}><Trash2 className="h-4.5 w-4.5 mr-2" />Clear Box</Button>
                <Button variant="outline" className="w-full justify-start" onClick={randomize}><Shuffle className="h-4.5 w-4.5 mr-2" />Randomize</Button>
                <Button variant="outline" className="w-full justify-start" onClick={fillRemaining} disabled={emptyCount === 0}><Dices className="h-4.5 w-4.5 mr-2" />Fill Remaining</Button>
              </div>
            </div>

            {filledCount > 0 && (
              <div className="card-surface rounded-2xl p-5 bg-accent/5 border-accent/20">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="h-5 w-5 text-accent" />
                  <span className="font-semibold text-foreground">Ready to order?</span>
                </div>
                <p className="text-sm text-muted mb-4">{filledCount} donuts ready — just add to bag and checkout!</p>
                <Button size="lg" className="w-full" onClick={handleAddToCart}>
                  <ShoppingBag className="h-5 w-5 mr-2" />
                  Add to Bag — {formatPrice(totalPrice)}
                </Button>
              </div>
            )}
          </motion.div>
        </aside>
      </div>
    </div>
  );
}