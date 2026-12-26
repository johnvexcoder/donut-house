"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ArrowLeft, MapPin, Home, Calendar, Clock, CheckCircle, Truck, CreditCard, ClipboardCheck, Mail, AlertCircle, ShoppingBag, User } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Price } from "@/components/ui/Price";
import { DonutArt } from "@/components/ui/DonutArt";
import { formatPrice } from "@/lib/format";
import { getProductById } from "@/data/products";
import { useCartStore } from "@/store/cart";
import { useCheckoutStore } from "@/store/checkout";
import { useUIStore } from "@/store/ui";
import { STORES } from "@/data/content";
const DELIVERY_METHODS = [
  { id: "standard", label: "Standard Delivery", fee: 50, eta: "Under 90 min", description: "Delivered within 90 minutes" },
  { id: "priority", label: "Priority Delivery", fee: 120, eta: "Under 45 min", description: "Rush delivery under 45 minutes" },
  { id: "scheduled", label: "Scheduled Delivery", fee: 80, eta: "Your chosen time", description: "Choose a 1-hour window" },
  { id: "pickup", label: "Store Pickup", fee: 0, eta: "Ready in 20 min", description: "Pick up at any Donut House" },
] as const;
import type { DeliveryMethodId } from "@/services/checkout";

const STEPS = [
  { id: "contact", label: "Contact", icon: Mail },
  { id: "delivery", label: "Delivery", icon: Truck },
  { id: "payment", label: "Payment", icon: CreditCard },
  { id: "review", label: "Review", icon: ClipboardCheck },
] as const;

const PH_PROVINCES = ["Metro Manila", "Cavite", "Laguna", "Batangas", "Rizal", "Bulacan", "Pampanga", "Bataan", "Zambales", "Tarlac", "Nueva Ecija", "Pangasinan", "La Union", "Ilocos Sur", "Ilocos Norte", "Cagayan", "Isabela", "Nueva Vizcaya", "Quirino", "Batanes"];

export default function CheckoutDeliveryPage() {
  const { items } = useCartStore();
  const {
    step,
    contact,
    delivery,
    setDelivery,
    setStep,
    nextStep,
    prevStep,
    getTotals,
    validateStep,
    isProcessing,
  } = useCheckoutStore();
  const { addToast } = useUIStore();

  const [method, setMethod] = useState<DeliveryMethodId>(delivery.method ?? "standard");
  const [storeId, setStoreId] = useState(delivery.storeId ?? "");
  const [scheduledAt, setScheduledAt] = useState(delivery.scheduledAt ?? "");
  const [formData, setFormData] = useState({
    firstName: delivery.firstName ?? "",
    lastName: delivery.lastName ?? "",
    line1: delivery.line1 ?? "",
    line2: delivery.line2 ?? "",
    city: delivery.city ?? "",
    province: delivery.province ?? "",
    postal: delivery.postal ?? "",
    country: delivery.country ?? "Philippines",
  });

  useEffect(() => {
    setDelivery({ ...delivery, method, storeId, scheduledAt, ...formData });
  }, [method, storeId, scheduledAt, formData, setDelivery, delivery]);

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
    if (validateStep("delivery")) {
      nextStep();
    } else {
      addToast({ type: "error", title: "Please fill in all required delivery fields" });
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <Link href="/checkout" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground mb-4">
            <ArrowLeft className="h-4 w-4" />
            Back to Contact
          </Link>
          <h1 className="font-display text-4xl font-semibold text-foreground">Checkout</h1>
          <p className="text-muted mt-1">Step 2 of 4: Choose delivery method and address</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="card-surface rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-semibold text-foreground">Delivery Method</h2>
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
                <div className="space-y-3">
                  {DELIVERY_METHODS.map((dm) => (
                    <label
                      key={dm.id}
                      className={cn(
                        "flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all",
                        method === dm.id
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                          : "border-border hover:border-primary/50 hover:bg-elevated",
                      )}
                    >
                      <input
                        type="radio"
                        name="deliveryMethod"
                        value={dm.id}
                        checked={method === dm.id}
                        onChange={() => setMethod(dm.id)}
                        className="h-4 w-4 accent-primary"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground">{dm.label}</span>
                          <Badge variant="info" size="sm">{dm.eta}</Badge>
                        </div>
                        <p className="text-sm text-muted mt-1">{dm.description}</p>
                      </div>
                      <div className="text-right">
                        <Price amount={dm.fee} size="md" />
                        {dm.fee === 0 && <span className="ml-2 text-sm text-success font-medium">Free</span>}
                      </div>
                    </label>
                  ))}
                </div>

                {method === "pickup" && (
                  <div className="space-y-4 p-4 rounded-xl bg-elevated border border-border">
                    <h3 className="font-medium text-foreground">Select Pickup Location</h3>
                    <div className="space-y-2">
                      {STORES.map((store) => (
                        <label
                          key={store.id}
                          className={cn(
                            "flex items-center gap-4 p-3 rounded-lg border cursor-pointer transition-all",
                            storeId === store.id
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50 hover:bg-elevated",
                          )}
                        >
                          <input
                            type="radio"
                            name="pickupStore"
                            value={store.id}
                            checked={storeId === store.id}
                            onChange={() => setStoreId(store.id)}
                            className="h-4 w-4 accent-primary"
                          />
                          <div className="flex-1">
                            <p className="font-medium text-foreground">{store.name}</p>
                            <p className="text-sm text-muted">{store.address}, {store.city}</p>
                            <p className="text-xs text-muted mt-1">{store.hours} · {store.distanceKm}km away</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {method === "scheduled" && (
                  <div className="space-y-4 p-4 rounded-xl bg-elevated border border-border">
                    <h3 className="font-medium text-foreground flex items-center gap-2"><Calendar className="h-5 w-5" /> Schedule Delivery</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label htmlFor="scheduleDate" className="block text-sm font-medium text-foreground">Delivery Date & Time</label>
                        <input
                          id="scheduleDate"
                          type="datetime-local"
                          value={scheduledAt}
                          onChange={(e) => setScheduledAt(e.target.value)}
                          min={new Date(Date.now() + 3600000).toISOString().slice(0, 16)}
                          max={new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 16)}
                          className="w-full h-10 px-4 rounded-xl bg-surface border border-border text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent"
                        />
                      </div>
                    </div>
                    <p className="text-sm text-muted">Choose a 1-hour delivery window. Available 8:00 AM - 8:00 PM daily.</p>
                  </div>
                )}

                {(method === "standard" || method === "priority") && (
                  <div className="space-y-6">
                    <h3 className="font-medium text-foreground">Delivery Address</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label htmlFor="firstName" className="block text-sm font-medium text-foreground">First Name <span className="text-error">*</span></label>
                        <Input id="firstName" value={formData.firstName} onChange={(e) => handleInputChange("firstName", e.target.value)} placeholder="Juan" required leftIcon={<User className="h-4.5 w-4.5" />} />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="lastName" className="block text-sm font-medium text-foreground">Last Name <span className="text-error">*</span></label>
                        <Input id="lastName" value={formData.lastName} onChange={(e) => handleInputChange("lastName", e.target.value)} placeholder="Dela Cruz" required leftIcon={<User className="h-4.5 w-4.5" />} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="line1" className="block text-sm font-medium text-foreground">Address Line 1 <span className="text-error">*</span></label>
                      <Input id="line1" value={formData.line1} onChange={(e) => handleInputChange("line1", e.target.value)} placeholder="Unit 123, Building Name" required leftIcon={<Home className="h-4.5 w-4.5" />} />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="line2" className="block text-sm font-medium text-foreground">Address Line 2 (Optional)</label>
                      <Input id="line2" value={formData.line2} onChange={(e) => handleInputChange("line2", e.target.value)} placeholder="Subdivision, Barangay" leftIcon={<Home className="h-4.5 w-4.5" />} />
                    </div>
                    <div className="grid sm:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <label htmlFor="city" className="block text-sm font-medium text-foreground">City <span className="text-error">*</span></label>
                        <Input id="city" value={formData.city} onChange={(e) => handleInputChange("city", e.target.value)} placeholder="Makati" required leftIcon={<MapPin className="h-4.5 w-4.5" />} />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="province" className="block text-sm font-medium text-foreground">Province <span className="text-error">*</span></label>
                        <select
                          id="province"
                          value={formData.province}
                          onChange={(e) => handleInputChange("province", e.target.value)}
                          required
                          className="w-full h-10 px-4 rounded-xl bg-surface border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent appearance-none bg-no-repeat bg-right pr-10"
                          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E\")" }}
                        >
                          <option value="">Select Province</option>
                          {PH_PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="postal" className="block text-sm font-medium text-foreground">Postal Code <span className="text-error">*</span></label>
                        <Input id="postal" type="text" value={formData.postal} onChange={(e) => handleInputChange("postal", e.target.value)} placeholder="1200" required leftIcon={<Mail className="h-4.5 w-4.5" />} />
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-4 border-t border-border">
                  <Button variant="outline" onClick={() => prevStep()} className="mr-3 min-w-[140px]">
                    <ArrowLeft className="h-4.5 w-4.5 mr-2" />
                    Back
                  </Button>
                  <Button type="submit" size="lg" disabled={isProcessing} className="min-w-[160px]">
                    {isProcessing ? "Processing..." : "Continue to Payment"}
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
                  <div className="flex justify-between"><span className="text-muted">Delivery</span><Price amount={totals.deliveryFee} size="md" /></div>
                  <div className="flex justify-between text-muted"><span>Estimated Tax (12%)</span><Price amount={totals.tax} size="sm" /></div>
                  {totals.discount > 0 && <div className="flex justify-between text-success"><span>Discount</span><span>−{formatPrice(totals.discount)}</span></div>}
                  <div className="flex justify-between font-semibold text-base pt-2 border-t border-border"><span>Total</span><Price amount={totals.total} size="lg" /></div>
                </div>
              </div>

              <div className="card-surface rounded-2xl p-5 bg-accent/5 border-accent/20">
                <div className="flex items-center gap-2 mb-2">
                  <Truck className="h-5 w-5 text-accent" />
                  <span className="font-semibold text-foreground">Delivery Promise</span>
                </div>
                <p className="text-sm text-muted mb-4">Fresh donuts delivered to your door. Track your order in real-time.</p>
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