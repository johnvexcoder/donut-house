import type { PromoCode } from "@/types";

export const PROMO_CODES: PromoCode[] = [
  {
    code: "DONUT10",
    type: "percent",
    value: 10,
    minSubtotal: 200,
    description: "10% off orders over ₱200",
    usageLabel: "Min ₱200",
  },
  {
    code: "WELCOME15",
    type: "percent",
    value: 15,
    minSubtotal: 0,
    description: "Welcome gift — 15% off your first order",
    expiresOn: new Date(Date.now() + 30 * 86400000).toISOString(),
    usageLabel: "New customers",
  },
  {
    code: "BOX20",
    type: "percent",
    value: 20,
    minSubtotal: 400,
    description: "20% off any donut box",
    usageLabel: "Boxes only",
  },
  {
    code: "STUDENT15",
    type: "percent",
    value: 15,
    minSubtotal: 150,
    description: "Student discount — 15% off",
    usageLabel: "Verified students",
  },
  {
    code: "COSMIC20",
    type: "percent",
    value: 20,
    minSubtotal: 350,
    description: "20% off Cosmic Collection bundle",
    usageLabel: "Cosmic items",
  },
  {
    code: "WEEKEND15",
    type: "percent",
    value: 15,
    minSubtotal: 250,
    description: "Weekend treat — 15% off",
    usageLabel: "Fri–Sun only",
  },
  {
    code: "BDAY12",
    type: "fixed",
    value: 380,
    minSubtotal: 380,
    description: "Free Classic Dozen Box on your birthday month",
    usageLabel: "Birthday reward",
  },
];

export function validatePromoCode(
  code: string,
  subtotal: number,
): { valid: boolean; promo?: PromoCode; discount: number; error?: string } {
  const normalized = code.trim().toUpperCase();
  const promo = PROMO_CODES.find((p) => p.code === normalized);

  if (!promo) {
    return { valid: false, discount: 0, error: "Invalid promo code. Please check and try again." };
  }

  if (promo.expiresOn && new Date(promo.expiresOn) < new Date()) {
    return { valid: false, discount: 0, error: "This promo code has expired." };
  }

  if (subtotal < promo.minSubtotal) {
    return {
      valid: false,
      discount: 0,
      error: `Minimum order of ${formatPrice(promo.minSubtotal)} required for this code.`,
    };
  }

  const discount = promo.type === "percent" ? Math.round(subtotal * (promo.value / 100)) : promo.value;
  const cappedDiscount = Math.min(discount, subtotal);

  return { valid: true, promo, discount: cappedDiscount };
}

export function formatPromoDescription(promo: PromoCode): string {
  if (promo.type === "percent") {
    return `${promo.value}% off`;
  }
  return formatPrice(promo.value) + " off";
}

function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}