"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { CheckCircle, Truck, CreditCard, MapPin, Calendar, Clock, Sparkles, ShoppingBag, ArrowRight, Star, Shield, Heart, Download, Share2, Copy, AlertCircle, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Price } from "@/components/ui/Price";
import { DonutArt } from "@/components/ui/DonutArt";
import { formatPrice, formatDateTime, generateOrderNumber } from "@/lib/format";
import { getProductById } from "@/data/products";
import type { Order, OrderStatus } from "@/types";
import { useCartStore } from "@/store/cart";
import { useUIStore } from "@/store/ui";
import { useAccountStore } from "@/store/account";
import { STORES } from "@/data/content";

const ORDER_STATUSES = [
  { id: "confirmed", label: "Confirmed", icon: CheckCircle },
  { id: "preparing", label: "Preparing", icon: Sparkles },
  { id: "glazed", label: "Glazed", icon: Star },
  { id: "packed", label: "Packed", icon: Shield },
  { id: "out-for-delivery", label: "Out for Delivery", icon: Truck },
  { id: "delivered", label: "Delivered", icon: CheckCircle },
] as const;


export default function OrderSuccessPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const orderId = params.id as string;
  const isNew = searchParams.get("new") === "true";

  const { items, clear } = useCartStore();
  const { addToast } = useUIStore();
  

  const [order, setOrder] = useState<Order | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (isNew) {
      // Create a mock order from cart for demo
      const totals = {
        subtotal: items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0),
        deliveryFee: 50,
        discount: 0,
        tax: 0,
        total: 0,
      };
      totals.tax = Math.round(Math.max(0, totals.subtotal - totals.discount) * 0.12);
      totals.total = Math.max(0, totals.subtotal - totals.discount + totals.deliveryFee + totals.tax);

      const newOrder = {
        id: generateOrderNumber(),
        placedAt: new Date().toISOString(),
        items: items.map((item) => ({
          name: item.name,
          image: item.image,
          qty: item.qty,
          unitPrice: item.unitPrice,
          options: item.options,
          isBox: item.isBox,
        })),
        subtotal: totals.subtotal,
        deliveryFee: totals.deliveryFee,
        discount: totals.discount,
        tax: totals.tax,
        total: totals.total,
        status: "confirmed" as const,
        tracking: ["confirmed", "preparing"] as OrderStatus[],
        delivery: {
          method: "standard",
          firstName: "Juan",
          lastName: "Dela Cruz",
          email: "juan@email.com",
          phone: "+63 917 123 4567",
          line1: "123 Main St",
          line2: "Brgy. Poblacion",
          city: "Makati",
          province: "Metro Manila",
          postal: "1200",
          country: "Philippines",
          eta: "Under 90 min",
          estimateLabel: "Standard Delivery",
          fee: 50,
        },
        payment: {
          method: "card",
          billingSameAsDelivery: true,
        },
        pointsEarned: Math.floor(totals.subtotal / 100),
      };

      setOrder(newOrder as Order);
      clear();
    } else {
      // Load from account store
      
      
    }
  }, [isNew, items, orderId, clear]);

  const statusIndex = order ? ORDER_STATUSES.findIndex((s) => s.id === order.status) : 0;

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center max-w-md">
          <AlertCircle className="h-16 w-16 mx-auto text-muted/50 mb-4" />
          <h1 className="font-display text-2xl font-semibold text-foreground mb-2">Order Not Found</h1>
          <p className="text-muted mb-6">This order doesn't exist or has been archived</p>
          <Link href="/menu">
            <Button size="lg"><ShoppingBag className="h-5 w-5 mr-2" /> Browse Menu</Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  const deliveryMethod = order.delivery;
  const isPickup = deliveryMethod.method === "pickup";
  const store = isPickup && deliveryMethod.storeId ? STORES.find((s) => s.id === deliveryMethod.storeId) : null;

  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-8 w-8 text-success animate-pulse" />
                <h1 className="font-display text-4xl font-semibold text-foreground">Order Confirmed!</h1>
              </div>
              <p className="text-muted">Your cosmic donuts are being prepared with love</p>
            </div>
            {isNew && (
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={() => navigator.share?.({ title: `Donut House Order ${order.id}`, text: `My order ${order.id} from Donut House`, url: window.location.href })}><Share2 className="h-4.5 w-4.5" /></Button>
                <Button variant="outline" onClick={() => navigator.clipboard.writeText(order.id).then(() => addToast({ type: "success", title: "Order ID copied" }))}><Copy className="h-4.5 w-4.5" /></Button>
                <Button variant="outline"><Download className="h-4.5 w-4.5 mr-2" />Receipt</Button>
              </div>
            )}
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="card-surface rounded-2xl p-6">
              <h2 className="font-display text-xl font-semibold text-foreground mb-4 flex items-center gap-2"><Truck className="h-5 w-5 text-accent" /> Order Tracking</h2>
              <div className="relative">
                <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-border" />
                <div className="space-y-6">
                  {ORDER_STATUSES.map((status, index) => {
                    const isCompleted = index < statusIndex;
                    const isCurrent = index === statusIndex;
                    const isFuture = index > statusIndex;
                    return (
                      <motion.div
                        key={status.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="relative flex items-start gap-4"
                      >
                        <div className={cn("flex h-16 w-16 items-center justify-center rounded-full border-2 z-10 transition-all",
                          isCompleted ? "bg-success border-success text-success-foreground" :
                          isCurrent ? "bg-primary border-primary text-primary-foreground ring-4 ring-primary/20 animate-pulse" :
                          "bg-elevated border-border text-muted"
                        )}>
                          {isCompleted ? <CheckCircle className="h-7 w-7" /> : <status.icon className="h-7 w-7" />}
                        </div>
                        <div className="flex-1 pt-1">
                          <div className={cn("font-medium transition-colors", isCompleted || isCurrent ? "text-foreground" : "text-muted")}>
                            {status.label}
                          </div>
                          <div className="text-sm text-muted mt-1">
                            {isCompleted && <span className="text-success">Completed</span>}
                            {isCurrent && <span className="text-primary">In progress</span>}
                            {isFuture && <span>Pending</span>}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="card-surface rounded-2xl p-6">
              <h2 className="font-display text-xl font-semibold text-foreground mb-4 flex items-center gap-2"><Sparkles className="h-5 w-5" /> Order Items</h2>
              <div className="space-y-3">
                {order.items.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center gap-4 p-3 rounded-xl bg-surface border border-border"
                  >
                    <Link href={item.isBox ? "/build-a-box" : "/menu"} className="flex-shrink-0">
                      <DonutArt paletteId={item.image} size={56} animated={false} />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground">{item.name}</p>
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
                    <div className="text-right">
                      <Price amount={item.unitPrice * item.qty} size="md" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="card-surface rounded-2xl p-6">
              <h2 className="font-display text-xl font-semibold text-foreground mb-4 flex items-center gap-2"><MapPin className="h-5 w-5 text-accent" /> Delivery Details</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Method</span>
                  <span className="font-medium">{isPickup ? `Pickup: ${store?.name ?? "Store"}` : deliveryMethod.estimateLabel}</span>
                </div>
                {!isPickup && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-muted">Recipient</span>
                      <span className="font-medium">{deliveryMethod.firstName} {deliveryMethod.lastName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Address</span>
                      <span className="font-medium text-right max-w-[60%] truncate">{deliveryMethod.line1}{deliveryMethod.line2 ? `, ${deliveryMethod.line2}` : ""}, {deliveryMethod.city}, {deliveryMethod.province} {deliveryMethod.postal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Contact</span>
                      <span className="font-medium">{deliveryMethod.phone} • {deliveryMethod.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">ETA</span>
                      <span className="font-medium">{deliveryMethod.eta}</span>
                    </div>
                  </>
                )}
                {isPickup && store && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-muted">Store</span>
                      <span className="font-medium">{store.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Address</span>
                      <span className="font-medium text-right max-w-[60%] truncate">{store.address}, {store.city}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Hours</span>
                      <span className="font-medium">{store.hours}</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="card-surface rounded-2xl p-6">
              <h2 className="font-display text-xl font-semibold text-foreground mb-4 flex items-center gap-2"><CreditCard className="h-5 w-5 text-berry" /> Payment</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Method</span>
                  <span className="font-medium capitalize">{order.payment.method.replace(/pay$/, " Pay").replace("ewallet", "E-Wallet")}</span>
                </div>
                {order.payment.method === "card" && order.payment.cardNumber && (
                  <div className="flex justify-between">
                    <span className="text-muted">Card</span>
                    <span className="font-medium">•••• {order.payment.cardNumber.slice(-4)}</span>
                  </div>
                )}
                {order.payment.method === "cod" && (
                  <div className="flex justify-between text-warning">
                    <span>Cash on Delivery</span>
                    <span>Pay on delivery</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-1">
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="sticky top-24 space-y-6">
              <div className="card-surface rounded-2xl p-5">
                <h3 className="font-semibold text-foreground mb-4">Order Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted">Subtotal</span><Price amount={order.subtotal} size="md" /></div>
                  <div className="flex justify-between"><span className="text-muted">Delivery</span><Price amount={order.deliveryFee} size="md" /></div>
                  <div className="flex justify-between text-muted"><span>Tax (12%)</span><Price amount={order.tax} size="sm" /></div>
                  {order.discount > 0 && <div className="flex justify-between text-success"><span>Discount</span><span>−{formatPrice(order.discount)}</span></div>}
                  <div className="flex justify-between font-semibold text-base pt-2 border-t border-border"><span>Total Paid</span><Price amount={order.total} size="xl" /></div>
                </div>
              </div>

              <div className="card-surface rounded-2xl p-5 bg-gold/10 border-gold/20">
                <div className="flex items-center gap-2 mb-3">
                  <Star className="h-5 w-5 text-gold" />
                  <span className="font-semibold text-foreground">Points Earned</span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-3xl font-bold text-gold">+{order.pointsEarned}</p>
                    <p className="text-sm text-muted">Points added to your account</p>
                  </div>
                  <Badge variant="new" className="text-lg px-3 py-1">Cosmic Level</Badge>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Link href="/menu">
                  <Button size="lg" className="w-full"><ShoppingBag className="h-5 w-5 mr-2" />Continue Shopping</Button>
                </Link>
                <Link href="/account/orders">
                  <Button variant="outline" className="w-full justify-start"><Heart className="h-4.5 w-4.5 mr-2" />View Order History</Button>
                </Link>
              </div>
            </motion.div>
          </aside>
        </div>
      </div>
    </div>
  );
}