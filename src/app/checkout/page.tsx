"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ArrowLeft, Mail, Phone, User, CheckCircle, Truck, CreditCard, ClipboardCheck, AlertCircle, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Price } from "@/components/ui/Price";
import { Badge } from "@/components/ui/Badge";
import { DonutArt } from "@/components/ui/DonutArt";
import { formatPrice } from "@/lib/format";
import { getProductById } from "@/data/products";
import { useCartStore } from "@/store/cart";
import { useCheckoutStore } from "@/store/checkout";
import { useUIStore } from "@/store/ui";
import type { CartItem } from "@/types";

const STEPS = [
  { id: "contact", label: "Contact", icon: Mail },
  { id: "delivery", label: "Delivery", icon: Truck },
  { id: "payment", label: "Payment", icon: CreditCard },
  { id: "review", label: "Review", icon: ClipboardCheck },
] as const;

export default function CheckoutContactPage() {
  const { items } = useCartStore();
  const {
    step,
    contact,
    setContact,
    setStep,
    nextStep,
    prevStep,
    getTotals,
    validateStep,
    isProcessing,
  } = useCheckoutStore();
  const { addToast } = useUIStore();

  const [email, setEmail] = useState(contact.email);
  const [phone, setPhone] = useState(contact.phone);

  useEffect(() => {
    setContact({ email, phone });
  }, [email, phone, setContact]);

  const totals = getTotals();

  const validItems = items.filter((item) => {
    const product = getProductById(item.productId);
    return product && product.stock > 0;
  });

  if (validItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center max-w-md">
          <AlertCircle className="h-16 w-16 mx-auto text-muted/50 mb-4" />
          <h1 className="font-display text-2xl font-semibold text-foreground mb-2">Cart is Empty</h1>
          <p className="text-muted mb-6">Add some cosmic donuts before checking out</p>
          <Link href="/menu">
            <Button size="lg"><ShoppingBag className="h-5 w-5 mr-2" /> Browse Menu</Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep("contact")) {
      nextStep();
    } else {
      addToast({ type: "error", title: "Please enter a valid email and phone number" });
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <Link href="/cart" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground mb-4">
            <ArrowLeft className="h-4 w-4" />
            Back to Cart
          </Link>
          <h1 className="font-display text-4xl font-semibold text-foreground">Checkout</h1>
          <p className="text-muted mt-1">Step 1 of 4: Enter your contact details</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="card-surface rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-semibold text-foreground">Contact Information</h2>
                <div className="flex items-center gap-1">
                  {STEPS.map((s, i) => (
                    <div key={s.id} className="flex items-center gap-1.5">
                      <div className={cn("h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium transition-all",
                        step === s.id ? "bg-primary text-primary-foreground" :
                        STEPS.findIndex((x) => x.id === step) > i ? "bg-success text-success-foreground" :
                        "bg-elevated border border-border text-muted")}>
                        {STEPS.findIndex((x) => x.id === step) > i ? <CheckCircle className="h-4.5 w-4.5" /> : <s.icon className="h-4.5 w-4.5" />}
                      </div>
                      {i < STEPS.length - 1 && <div className={cn("h-0.5 w-12 mx-1", STEPS.findIndex((x) => x.id === step) > i ? "bg-success" : "bg-border")} />}
                    </div>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="email" className="block text-sm font-medium text-foreground">Email Address <span className="text-error">*</span></label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@email.com"
                      autoComplete="email"
                      required
                      leftIcon={<Mail className="h-4.5 w-4.5" />}
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="phone" className="block text-sm font-medium text-foreground">Phone Number <span className="text-error">*</span></label>
                    <Input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+63 9XX XXX XXXX"
                      autoComplete="tel"
                      required
                      leftIcon={<Phone className="h-4.5 w-4.5" />}
                    />
                  </div>
                </div>

                <p className="text-sm text-muted">
                  We'll send your order confirmation and delivery updates to this email and phone number.
                </p>

                <div className="flex justify-end pt-4 border-t border-border">
                  <Button type="submit" size="lg" disabled={isProcessing} className="min-w-[160px]">
                    {isProcessing ? "Processing..." : "Continue to Delivery"}
                    <ArrowRight className="h-4.5 w-4.5 ml-2" />
                  </Button>
                </div>
              </form>
            </div>
          </div>

          <aside className="lg:col-span-1">
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="sticky top-24 space-y-6">
              <div className="card-surface rounded-2xl p-5">
                <h3 className="font-semibold text-foreground mb-4">Order Summary</h3>
                <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                  {validItems.map((item) => {
                    const product = getProductById(item.productId);
                    return (
                      <div key={item.lineId} className="flex items-center gap-3">
                        <Link href={product ? `/product/${product.slug}` : "#"} className="flex-shrink-0">
                          <DonutArt paletteId={product?.images[0] ?? "vanilla"} size={48} animated={false} />
                        </Link>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">{item.name}</p>
                          <div className="flex items-center gap-1.5 text-xs text-muted">
                            <span>Qty: {item.qty}</span>
                            <Price amount={item.unitPrice} size="sm" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="border-t border-border pt-3 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted">Subtotal</span><Price amount={totals.subtotal} size="md" /></div>
                  <div className="flex justify-between text-muted"><span>Delivery</span><span>Calculated next step</span></div>
                  <div className="flex justify-between text-muted"><span>Estimated Tax (12%)</span><Price amount={Math.round(totals.subtotal * 0.12)} size="sm" /></div>
                  <div className="flex justify-between font-semibold text-base pt-2 border-t border-border"><span>Estimated Total</span><Price amount={totals.subtotal + Math.round(totals.subtotal * 0.12) + 50} size="lg" /></div>
                </div>
              </div>

              <div className="card-surface rounded-2xl p-5 bg-accent/5 border-accent/20">
                <div className="flex items-center gap-2 mb-2">
                  <Truck className="h-5 w-5 text-accent" />
                  <span className="font-semibold text-foreground">Same-Day Delivery</span>
                </div>
                <p className="text-sm text-muted mb-4">Available for Metro Manila. Delivery fee calculated at delivery step.</p>
                <Link href="/menu">
                  <Button variant="outline" className="w-full justify-start"><ArrowLeft className="h-4.5 w-4.5 mr-2 rotate-180" />Continue Shopping</Button>
                </Link>
              </div>
            </motion.div>
          </aside>
        </div>
      </div>
    </div>
  );
}