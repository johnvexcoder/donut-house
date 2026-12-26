"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ArrowLeft, CheckCircle, ClipboardCheck, Mail, Truck, CreditCard, User, MapPin, Calendar, Lock, AlertCircle, ShoppingBag, Sparkles, Gift, Shield, Star, ChevronDown, ChevronUp, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Price } from "@/components/ui/Price";
import { DonutArt } from "@/components/ui/DonutArt";
import { formatPrice, formatDateTime } from "@/lib/format";
import { getProductById } from "@/data/products";
import { useCartStore } from "@/store/cart";
import { useCheckoutStore } from "@/store/checkout";
import { useUIStore } from "@/store/ui";
import { STORES } from "@/data/content";
const DELIVERY_METHODS = [
  { id: "standard", label: "Standard Delivery", fee: 50, eta: "Under 90 min" },
  { id: "priority", label: "Priority Delivery", fee: 120, eta: "Under 45 min" },
  { id: "scheduled", label: "Scheduled Delivery", fee: 80, eta: "Your chosen time" },
  { id: "pickup", label: "Store Pickup", fee: 0, eta: "Ready in 20 min" },
] as const;

const STEPS = [
  { id: "contact", label: "Contact", icon: Mail },
  { id: "delivery", label: "Delivery", icon: Truck },
  { id: "payment", label: "Payment", icon: CreditCard },
  { id: "review", label: "Review", icon: ClipboardCheck },
] as const;

export default function CheckoutReviewPage() {
  const { items, clear } = useCartStore();
  const {
    step,
    contact,
    delivery,
    billing,
    promoCode,
    getTotals,
    validateStep,
    submitOrder,
    isProcessing,
    processingStage,
    order,
    reset,
  } = useCheckoutStore();
  const { addToast, openDrawer } = useUIStore();

  const [showBilling, setShowBilling] = useState(false);
  const [showDelivery, setShowDelivery] = useState(false);

  const totals = getTotals();
  const deliveryMethod = delivery.method ?? "standard";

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

  const getDeliveryMethodLabel = () => {
    const method = deliveryMethod;
    if (method === "pickup" && delivery.storeId) {
      const store = STORES.find((s) => s.id === delivery.storeId);
      return store ? `Pickup: ${store.name}` : "Store Pickup";
    }
    if (method === "scheduled" && delivery.scheduledAt) {
      return `Scheduled: ${formatDateTime(delivery.scheduledAt)}`;
    }
    return DELIVERY_METHODS.find((m) => m.id === method)?.label ?? "Delivery";
  };

  const getPaymentMethodLabel = () => {
    const method = billing.method ?? "card";
    const labels: Record<string, string> = {
      card: "Credit / Debit Card",
      ewallet: "E-Wallet (GCash / Maya)",
      paypal: "PayPal",
      applepay: "Apple Pay",
      googlepay: "Google Pay",
      cod: "Cash on Delivery",
    };
    return labels[method] ?? method;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await submitOrder();
    if (result.success && result.orderId) {
      // Navigation handled by checkout store
    }
  };

  if (order?.success) {
    // Redirect to success page - handled by checkout store
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-md">
          <CheckCircle className="h-16 w-16 mx-auto text-success mb-4 animate-pulse" />
          <h1 className="font-display text-2xl font-semibold text-foreground mb-2">Order Confirmed!</h1>
          <p className="text-muted mb-6">Redirecting to order confirmation...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <Link href="/checkout/payment" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground mb-4">
            <ArrowLeft className="h-4 w-4" />
            Back to Payment
          </Link>
          <h1 className="font-display text-4xl font-semibold text-foreground">Checkout</h1>
          <p className="text-muted mt-1">Step 4 of 4: Review your order</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="card-surface rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-semibold text-foreground">Review Order</h2>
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
                <div className="space-y-4">
                  <h3 className="font-medium text-foreground">Contact</h3>
                  <div className="flex items-center gap-2 text-muted">
                    <Mail className="h-4.5 w-4.5" />
                    <span>{contact.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted">
                    <Phone className="h-4.5 w-4.5" />
                    <span>{contact.phone}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-foreground">Delivery</h3>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setShowDelivery(!showDelivery)} className="text-muted hover:text-foreground">
                      {showDelivery ? <ChevronUp className="h-4.5 w-4.5" /> : <ChevronDown className="h-4.5 w-4.5" />}
                    </Button>
                  </div>
                  <AnimatePresence>
                    {showDelivery && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="space-y-2 text-muted pl-6 border-l-2 border-border">
                        <div className="flex items-center gap-2"><Truck className="h-4.5 w-4.5" /><span>{getDeliveryMethodLabel()}</span></div>
                        {(delivery.method === "standard" || delivery.method === "priority") && (
                          <>
                            <div className="flex items-center gap-2"><User className="h-4.5 w-4.5" /><span>{delivery.firstName} {delivery.lastName}</span></div>
                            <div className="flex items-center gap-2"><MapPin className="h-4.5 w-4.5" /><span>{delivery.line1}{delivery.line2 ? `, ${delivery.line2}` : ""}</span></div>
                            <div className="flex items-center gap-2"><MapPin className="h-4.5 w-4.5" /><span>{delivery.city}, {delivery.province} {delivery.postal}</span></div>
                            <div className="flex items-center gap-2"><Mail className="h-4.5 w-4.5" /><span>{delivery.country}</span></div>
                          </>
                        )}
                        {delivery.method === "pickup" && delivery.storeId && (
                          <>
                            <div className="flex items-center gap-2"><MapPin className="h-4.5 w-4.5" /><span>Pickup at store</span></div>
                            {(() => {
                              const store = STORES.find((s) => s.id === delivery.storeId);
                              return store && (
                                <div className="flex items-center gap-2 pl-6"><MapPin className="h-4.5 w-4.5" /><span>{store.name} — {store.address}, {store.city}</span></div>
                              );
                            })()}
                          </>
                        )}
                        {delivery.method === "scheduled" && delivery.scheduledAt && (
                          <div className="flex items-center gap-2"><Calendar className="h-4.5 w-4.5" /><span>{formatDateTime(delivery.scheduledAt)}</span></div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-foreground">Payment</h3>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setShowBilling(!showBilling)} className="text-muted hover:text-foreground">
                      {showBilling ? <ChevronUp className="h-4.5 w-4.5" /> : <ChevronDown className="h-4.5 w-4.5" />}
                    </Button>
                  </div>
                  <AnimatePresence>
                    {showBilling && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="space-y-2 text-muted pl-6 border-l-2 border-border">
                        <div className="flex items-center gap-2"><CreditCard className="h-4.5 w-4.5" /><span>{getPaymentMethodLabel()}</span></div>
                        {billing.method === "card" && billing.cardNumber && (
                          <div className="flex items-center gap-2 pl-6"><Lock className="h-4.5 w-4.5" /><span>Ending in {billing.cardNumber.slice(-4)}</span></div>
                        )}
                        {billing.method === "cod" && (
                          <div className="flex items-center gap-2 pl-6 text-warning"><AlertCircle className="h-4.5 w-4.5" /><span>Pay on delivery</span></div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="border-t border-border pt-6">
                  <h3 className="font-medium text-foreground mb-4">Items</h3>
                  <div className="space-y-3">
                    {validItems.map((item) => {
                      const product = getProductById(item.productId);
                      return (
                        <div key={item.lineId} className="flex items-center gap-4 p-3 rounded-xl bg-surface border border-border">
                          <Link href={product ? `/product/${product.slug}` : "#"} className="flex-shrink-0">
                            <DonutArt paletteId={product?.images[0] ?? "vanilla"} size={48} animated={false} />
                          </Link>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-foreground truncate">{item.name}</p>
                            <div className="flex flex-wrap gap-1.5 text-xs text-muted mt-1">
                              <span>Qty: {item.qty}</span>
                              <Price amount={item.unitPrice} size="sm" />
                              {item.options && (
                                <>
                                  {item.options.size && <Badge variant="default" size="sm">{item.options.size}</Badge>}
                                  {item.options.glaze && <Badge variant="info" size="sm">{item.options.glaze}</Badge>}
                                  {item.options.filling && item.options.filling !== "none" && <Badge variant="default" size="sm">Filled</Badge>}
                                  {item.options.toppings && item.options.toppings !== "plain" && <Badge variant="default" size="sm">{item.options.toppings}</Badge>}
                                </>
                              )}
                            </div>
                          </div>
                          <Price amount={item.unitPrice * item.qty} size="md" />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-6 border-t border-border space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Subtotal ({items.reduce((sum, i) => sum + i.qty, 0)} items)</span>
                    <Price amount={totals.subtotal} size="md" />
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Delivery</span>
                    <Price amount={totals.deliveryFee} size="md" />
                  </div>
                  <div className="flex justify-between text-sm text-muted">
                    <span>Estimated Tax (12%)</span>
                    <Price amount={totals.tax} size="sm" />
                  </div>
                  {totals.discount > 0 && (
                    <div className="flex justify-between text-sm text-success">
                      <span>Discount ({totals.promo?.code})</span>
                      <span>−{formatPrice(totals.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-base pt-2 border-t border-border">
                    <span>Total</span>
                    <Price amount={totals.total} size="xl" />
                  </div>
                </div>

                <div className="pt-4 border-t border-border flex justify-end">
                  <Button type="submit" size="lg" disabled={isProcessing} className="min-w-[200px]">
                    {isProcessing ? (
                      <>
                        {processingStage === "processing" && <span className="flex items-center gap-2">Preparing order… <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" /></span>}
                        {processingStage === "authorizing" && <span className="flex items-center gap-2">Authorizing payment… <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" /></span>}
                        {processingStage === "success" && <span className="flex items-center gap-2">Confirmed! <CheckCircle className="h-4.5 w-4.5" /></span>}
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-5 w-5 mr-2" />
                        Place Order — {formatPrice(totals.total)}
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>

            <div className="card-surface rounded-2xl p-6 bg-elevated/50">
              <h3 className="font-medium text-foreground mb-4 flex items-center gap-2"><Gift className="h-5 w-5 text-gold" /> Gift Note (Optional)</h3>
              <textarea
                placeholder="Add a personal message for the recipient..."
                className="w-full h-24 px-4 py-3 rounded-xl bg-surface border border-border text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent resize-none"
              />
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
                  <div className="flex justify-between"><span className="text-muted">Delivery</span><Price amount={totals.deliveryFee} size="md" /></div>
                  <div className="flex justify-between text-muted"><span>Estimated Tax (12%)</span><Price amount={totals.tax} size="sm" /></div>
                  {totals.discount > 0 && <div className="flex justify-between text-success"><span>Discount</span><span>−{formatPrice(totals.discount)}</span></div>}
                  <div className="flex justify-between font-semibold text-base pt-2 border-t border-border"><span>Total</span><Price amount={totals.total} size="lg" /></div>
                </div>
              </div>

              <div className="card-surface rounded-2xl p-5 bg-accent/5 border-accent/20">
                <div className="flex items-center gap-2 mb-3">
                  <Shield className="h-5 w-5 text-berry" />
                  <span className="font-semibold text-foreground">Order Protection</span>
                </div>
                <div className="space-y-2 text-sm text-muted mb-4">
                  <div className="flex items-center gap-2"><Star className="h-4.5 w-4.5" /><span>Freshness guaranteed</span></div>
                  <div className="flex items-center gap-2"><Star className="h-4.5 w-4.5" /><span>Easy returns</span></div>
                  <div className="flex items-center gap-2"><Star className="h-4.5 w-4.5" /><span>24/7 support</span></div>
                </div>
                <Link href="/cart">
                  <Button variant="outline" className="w-full justify-start"><ArrowLeft className="h-4.5 w-4.5 mr-2 rotate-180" />Edit Cart</Button>
                </Link>
              </div>
            </motion.div>
          </aside>
        </div>
      </div>
    </div>
  );
}