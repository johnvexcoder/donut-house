import type { CartItem, DeliveryDetails, BillingDetails, Order, PromoCode } from "@/types";
import { computeSubtotal, computeItemCount } from "./cart";
import { formatPrice, generateOrderNumber, sleep } from "@/lib/format";
import { validatePromoCode } from "@/lib/promo";
import { STORES } from "@/data/content";

export const DELIVERY_METHODS = [
  { id: "standard", label: "Standard Delivery", fee: 50, eta: "Under 90 min", description: "Delivered within 90 minutes" },
  { id: "priority", label: "Priority Delivery", fee: 120, eta: "Under 45 min", description: "Rush delivery under 45 minutes" },
  { id: "scheduled", label: "Scheduled Delivery", fee: 80, eta: "Your chosen time", description: "Choose a 1-hour window" },
  { id: "pickup", label: "Store Pickup", fee: 0, eta: "Ready in 20 min", description: "Pick up at any Donut House" },
] as const;

export type DeliveryMethodId = (typeof DELIVERY_METHODS)[number]["id"];

export function getDeliveryMethod(id: DeliveryMethodId) {
  return DELIVERY_METHODS.find((m) => m.id === id);
}

export function calculateOrderTotals(
  items: CartItem[],
  deliveryMethod: DeliveryMethodId,
  promoCode?: string,
): {
  subtotal: number;
  deliveryFee: number;
  discount: number;
  tax: number;
  total: number;
  promo?: PromoCode;
  promoError?: string;
} {
  const subtotal = computeSubtotal(items);
  const delivery = getDeliveryMethod(deliveryMethod);
  const deliveryFee = delivery?.fee ?? 0;

  let discount = 0;
  let promo: PromoCode | undefined;
  let promoError: string | undefined;

  if (promoCode) {
    const result = validatePromoCode(promoCode, subtotal);
    if (result.valid && result.promo) {
      discount = result.discount;
      promo = result.promo;
    } else {
      promoError = result.error;
    }
  }

  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * 0.12);
  const total = Math.max(0, taxable + deliveryFee + tax);

  return { subtotal, deliveryFee, discount, tax, total, promo, promoError };
}

export function buildDeliveryDetails(
  method: DeliveryMethodId,
  formData: Partial<DeliveryDetails>,
  storeId?: string,
): DeliveryDetails {
  const delivery = getDeliveryMethod(method);
  const store = storeId ? STORES.find((s) => s.id === storeId) : null;

  return {
    method,
    firstName: formData.firstName ?? "",
    lastName: formData.lastName ?? "",
    email: formData.email ?? "",
    phone: formData.phone ?? "",
    line1: formData.line1 ?? "",
    line2: formData.line2 ?? "",
    city: formData.city ?? "",
    province: formData.province ?? "",
    postal: formData.postal ?? "",
    country: formData.country ?? "Philippines",
    storeId,
    scheduledAt: formData.scheduledAt,
    eta: delivery?.eta ?? "Calculating...",
    estimateLabel: delivery?.label ?? "Delivery",
    fee: delivery?.fee ?? 0,
  };
}

export function buildBillingDetails(method: BillingDetails["method"], formData: Partial<BillingDetails>): BillingDetails {
  return {
    method,
    cardholder: formData.cardholder,
    cardNumber: formData.cardNumber,
    expiry: formData.expiry,
    cvc: formData.cvc,
    saveCard: formData.saveCard,
    billingSameAsDelivery: formData.billingSameAsDelivery ?? true,
  };
}

export function createOrder(
  items: CartItem[],
  delivery: DeliveryDetails,
  billing: BillingDetails,
  promoCode?: string,
): Order {
  const totals = calculateOrderTotals(items, delivery.method, promoCode);

  const orderItems = items.map((item) => ({
    name: item.name,
    image: item.image,
    qty: item.qty,
    unitPrice: item.unitPrice,
    options: item.options,
    isBox: item.isBox,
  }));

  return {
    id: generateOrderNumber(),
    placedAt: new Date().toISOString(),
    items: orderItems,
    subtotal: totals.subtotal,
    deliveryFee: totals.deliveryFee,
    discount: totals.discount,
    tax: totals.tax,
    total: totals.total,
    promoCode: totals.promo?.code,
    status: "confirmed",
    tracking: ["confirmed"],
    delivery,
    payment: billing,
    pointsEarned: Math.floor(totals.subtotal / 100),
  };
}

export async function processPayment(order: Order): Promise<{ success: boolean; order: Order; error?: string }> {
  await sleep(1500);

  if (order.payment.method === "card") {
    const cardNum = order.payment.cardNumber?.replace(/\s/g, "") ?? "";
    if (!luhnCheck(cardNum)) {
      return { success: false, order, error: "Invalid card number. Please check and try again." };
    }
    if (!order.payment.expiry || !/^\d{2}\/\d{2}$/.test(order.payment.expiry)) {
      return { success: false, order, error: "Invalid expiry date. Use MM/YY format." };
    }
    if (!order.payment.cvc || !/^\d{3,4}$/.test(order.payment.cvc)) {
      return { success: false, order, error: "Invalid CVC." };
    }
  }

  const updatedOrder: Order = {
    ...order,
    status: "confirmed",
    tracking: ["confirmed", "preparing"],
  };

  return { success: true, order: updatedOrder };
}

function luhnCheck(num: string): boolean {
  let sum = 0;
  let alt = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let n = parseInt(num[i], 10);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

export async function getOrderStatus(orderId: string): Promise<Order["status"]> {
  await sleep(200);
  return "confirmed";
}

export function getDeliveryFee(method: DeliveryMethodId): number {
  return getDeliveryMethod(method)?.fee ?? 0;
}

export function getDeliveryEta(method: DeliveryMethodId): string {
  return getDeliveryMethod(method)?.eta ?? "";
}

export function formatDeliveryDetails(details: DeliveryDetails): string {
  if (details.method === "pickup" && details.storeId) {
    const store = STORES.find((s) => s.id === details.storeId);
    return store ? `${store.name} — ${store.address}, ${store.city}` : "Store Pickup";
  }
  const parts = [
    `${details.firstName} ${details.lastName}`,
    details.line1,
    details.line2,
    `${details.city}, ${details.province} ${details.postal}`,
    details.country,
  ].filter(Boolean);
  return parts.join(", ");
}