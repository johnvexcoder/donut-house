"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ArrowLeft, CreditCard, CheckCircle, ClipboardCheck, Mail, Truck, Shield, Lock, AlertCircle, ShoppingBag, User, Calendar, Home, MapPin, ChevronDown, Tag, Smartphone, Wallet } from "lucide-react";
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
import type { BillingDetails } from "@/types";

const STEPS = [
  { id: "contact", label: "Contact", icon: Mail },
  { id: "delivery", label: "Delivery", icon: Truck },
  { id: "payment", label: "Payment", icon: CreditCard },
  { id: "review", label: "Review", icon: ClipboardCheck },
] as const;

const PAYMENT_METHODS: BillingDetails["method"][] = ["card", "ewallet", "paypal", "applepay", "googlepay", "cod"];

const PAYMENT_LABELS: Record<BillingDetails["method"], string> = {
  card: "Credit / Debit Card",
  ewallet: "E-Wallet (GCash / Maya)",
  paypal: "PayPal",
  applepay: "Apple Pay",
  googlepay: "Google Pay",
  cod: "Cash on Delivery",
};

const PAYMENT_ICONS: Record<BillingDetails["method"], React.ReactNode> = {
  card: <CreditCard className="h-5 w-5" />,
  ewallet: <Smartphone className="h-5 w-5" />,
  paypal: <Wallet className="h-5 w-5" />,
  applepay: <Smartphone className="h-5 w-5" />,
  googlepay: <CreditCard className="h-5 w-5" />,
  cod: <CreditCard className="h-5 w-5" />,
};

export default function CheckoutPaymentPage() {
  const { items } = useCartStore();
  const {
    step,
    delivery,
    billing,
    setBilling,
    setStep,
    nextStep,
    prevStep,
    getTotals,
    validateStep,
    isProcessing,
    promoCode,
  } = useCheckoutStore();
  const { addToast } = useUIStore();

  const [method, setMethod] = useState<BillingDetails["method"]>(billing.method ?? "card");
  const [cardholder, setCardholder] = useState(billing.cardholder ?? "");
  const [cardNumber, setCardNumber] = useState(billing.cardNumber ?? "");
  const [expiry, setExpiry] = useState(billing.expiry ?? "");
  const [cvc, setCvc] = useState(billing.cvc ?? "");
  const [saveCard, setSaveCard] = useState(billing.saveCard ?? false);
  const [billingSameAsDelivery, setBillingSameAsDelivery] = useState(billing.billingSameAsDelivery ?? true);

  const totals = getTotals();

  const validItems = items.filter((item) => {
    const product = getProductById(item.productId);
    return product && product.stock > 0;
  });

  useEffect(() => {
    setBilling({
      method,
      cardholder,
      cardNumber: cardNumber.replace(/\s/g, ""),
      expiry,
      cvc,
      saveCard,
      billingSameAsDelivery,
    });
  }, [method, cardholder, cardNumber, expiry, cvc, saveCard, billingSameAsDelivery, setBilling]);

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

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, "").slice(0, 16);
    const groups = cleaned.match(/.{1,4}/g);
    return groups ? groups.join(" ") : cleaned;
  };

  const formatExpiry = (value: string) => {
    const cleaned = value.replace(/\D/g, "").slice(0, 4);
    if (cleaned.length >= 3) return `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
    return cleaned;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep("payment")) {
      nextStep();
    } else {
      addToast({ type: "error", title: "Please fill in all required payment fields" });
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <Link href="/checkout/delivery" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground mb-4">
            <ArrowLeft className="h-4 w-4" />
            Back to Delivery
          </Link>
          <h1 className="font-display text-4xl font-semibold text-foreground">Checkout</h1>
          <p className="text-muted mt-1">Step 3 of 4: Choose payment method</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="card-surface rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-semibold text-foreground">Payment Method</h2>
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
                  {PAYMENT_METHODS.map((pm) => (
                    <label
                      key={pm}
                      className={cn(
                        "flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all",
                        method === pm
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                          : "border-border hover:border-primary/50 hover:bg-elevated",
                      )}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={pm}
                        checked={method === pm}
                        onChange={() => setMethod(pm)}
                        className="h-4 w-4 accent-primary"
                      />
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-elevated border border-border">
                          {PAYMENT_ICONS[pm]}
                        </div>
                        <span className="font-medium text-foreground">{PAYMENT_LABELS[pm]}</span>
                      </div>
                    </label>
                  ))}
                </div>

                {method === "card" && (
                  <div className="space-y-4 p-4 rounded-xl bg-elevated border border-border">
                    <h3 className="font-medium text-foreground flex items-center gap-2"><Lock className="h-5 w-5" /> Card Details</h3>
                    <div className="space-y-2">
                      <label htmlFor="cardholder" className="block text-sm font-medium text-foreground">Cardholder Name <span className="text-error">*</span></label>
                      <Input
                        id="cardholder"
                        value={cardholder}
                        onChange={(e) => setCardholder(e.target.value)}
                        placeholder="JUAN DELA CRUZ"
                        required
                        leftIcon={<User className="h-4.5 w-4.5" />}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="cardNumber" className="block text-sm font-medium text-foreground">Card Number <span className="text-error">*</span></label>
                      <Input
                        id="cardNumber"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="4242 4242 4242 4242"
                        maxLength={19}
                        required
                        leftIcon={<CreditCard className="h-4.5 w-4.5" />}
                        type="text"
                        inputMode="numeric"
                      />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label htmlFor="expiry" className="block text-sm font-medium text-foreground">Expiry (MM/YY) <span className="text-error">*</span></label>
                        <Input
                          id="expiry"
                          value={expiry}
                          onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                          placeholder="12/28"
                          maxLength={5}
                          required
                          leftIcon={<Calendar className="h-4.5 w-4.5" />}
                          type="text"
                          inputMode="numeric"
                        />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="cvc" className="block text-sm font-medium text-foreground">CVC <span className="text-error">*</span></label>
                        <Input
                          id="cvc"
                          value={cvc}
                          onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                          placeholder="123"
                          maxLength={4}
                          required
                          leftIcon={<Lock className="h-4.5 w-4.5" />}
                          type="text"
                          inputMode="numeric"
                        />
                      </div>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={saveCard}
                        onChange={(e) => setSaveCard(e.target.checked)}
                        className="h-4 w-4 accent-primary rounded border-border"
                      />
                      <span className="text-sm text-muted">Save card for future orders</span>
                    </label>
                  </div>
                )}

                {method === "cod" && (
                  <div className="p-4 rounded-xl bg-warning/10 border border-warning/20">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="h-5 w-5 text-warning" />
                      <span className="font-medium text-warning">Cash on Delivery</span>
                    </div>
                    <p className="text-sm text-muted">Pay with cash when your donuts arrive. Exact change appreciated. Maximum order: ₱5,000.</p>
                  </div>
                )}

                {(method === "ewallet" || method === "paypal" || method === "applepay" || method === "googlepay") && (
                  <div className="p-4 rounded-xl bg-elevated border border-border">
                    <p className="text-sm text-muted">You'll be redirected to complete payment on the {PAYMENT_LABELS[method]} platform after placing your order.</p>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={billingSameAsDelivery}
                      onChange={(e) => setBillingSameAsDelivery(e.target.checked)}
                      className="h-4 w-4 accent-primary rounded border-border"
                    />
                    <span className="text-sm text-muted">Billing address same as delivery</span>
                  </label>
                  {!billingSameAsDelivery && (
                    <div className="grid sm:grid-cols-2 gap-4 pl-6">
                      <div className="space-y-2">
                        <label htmlFor="billLine1" className="block text-sm font-medium text-foreground">Billing Address Line 1</label>
                        <Input id="billLine1" placeholder="Billing address" leftIcon={<Home className="h-4.5 w-4.5" />} />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="billCity" className="block text-sm font-medium text-foreground">City</label>
                        <Input id="billCity" placeholder="City" leftIcon={<MapPin className="h-4.5 w-4.5" />} />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="billPostal" className="block text-sm font-medium text-foreground">Postal Code</label>
                        <Input id="billPostal" placeholder="Postal code" leftIcon={<Mail className="h-4.5 w-4.5" />} />
                      </div>
                    </div>
                  )}
                </div>

                {promoCode && (
                  <div className="p-4 rounded-xl bg-gold/10 border border-gold/20">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Tag className="h-5 w-5 text-gold" />
                        <span className="font-medium text-foreground">Promo Applied: {promoCode}</span>
                      </div>
                      <Badge variant="success" size="sm">−{formatPrice(totals.discount)}</Badge>
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-4 border-t border-border">
                  <Button variant="outline" onClick={() => prevStep()} className="mr-3 min-w-[140px]">
                    <ArrowLeft className="h-4.5 w-4.5 mr-2" />
                    Back
                  </Button>
                  <Button type="submit" size="lg" disabled={isProcessing} className="min-w-[160px]">
                    {isProcessing ? "Processing..." : "Review Order"}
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
                <div className="flex items-center gap-2 mb-3">
                  <Shield className="h-5 w-5 text-berry" />
                  <span className="font-semibold text-foreground">Secure Checkout</span>
                </div>
                <div className="space-y-2 text-sm text-muted mb-4">
                  <div className="flex items-center gap-2"><Lock className="h-4.5 w-4.5" /><span>PCI DSS Compliant</span></div>
                  <div className="flex items-center gap-2"><Lock className="h-4.5 w-4.5" /><span>256-bit Encryption</span></div>
                  <div className="flex items-center gap-2"><Lock className="h-4.5 w-4.5" /><span>No Card Storage</span></div>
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