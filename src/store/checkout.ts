import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { DeliveryDetails, BillingDetails, CartItem } from "@/types";
import { calculateOrderTotals, DELIVERY_METHODS, buildDeliveryDetails, buildBillingDetails, createOrder, processPayment } from "@/services/checkout";
import { useCartStore } from "./cart";
import { useUIStore } from "./ui";
import { addOrder } from "@/services/account";
import { sleep } from "@/lib/format";

export type CheckoutStep = "contact" | "delivery" | "payment" | "review";

interface CheckoutState {
  step: CheckoutStep;
  contact: { email: string; phone: string };
  delivery: Partial<DeliveryDetails>;
  billing: Partial<BillingDetails>;
  promoCode: string;
  order: { id: string; success: boolean } | null;
  isProcessing: boolean;
  processingStage: "processing" | "authorizing" | "success" | null;
  error: string | null;

  setStep: (step: CheckoutStep) => void;
  nextStep: () => void;
  prevStep: () => void;

  setContact: (data: Partial<{ email: string; phone: string }>) => void;
  setDelivery: (data: Partial<DeliveryDetails>) => void;
  setBilling: (data: Partial<BillingDetails>) => void;

  setPromoCode: (code: string) => void;

  getTotals: () => ReturnType<typeof calculateOrderTotals>;
  validateStep: (step: CheckoutStep) => boolean;

  submitOrder: () => Promise<{ success: boolean; orderId?: string; error?: string }>;
  reset: () => void;
}

const INITIAL_STATE = {
  step: "contact" as CheckoutStep,
  contact: { email: "", phone: "" },
  delivery: {},
  billing: {},
  promoCode: "",
  order: null,
  isProcessing: false,
  processingStage: null,
  error: null,
};

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,

      setStep: (step) => set({ step }),

      nextStep: () => {
        const { step } = get();
        const steps: CheckoutStep[] = ["contact", "delivery", "payment", "review"];
        const idx = steps.indexOf(step);
        if (idx < steps.length - 1) set({ step: steps[idx + 1] });
      },

      prevStep: () => {
        const { step } = get();
        const steps: CheckoutStep[] = ["contact", "delivery", "payment", "review"];
        const idx = steps.indexOf(step);
        if (idx > 0) set({ step: steps[idx - 1] });
      },

      setContact: (data) => set({ contact: { ...get().contact, ...data } }),
      setDelivery: (data) => set({ delivery: { ...get().delivery, ...data } }),
      setBilling: (data) => set({ billing: { ...get().billing, ...data } }),

      setPromoCode: (code) => set({ promoCode: code.trim().toUpperCase() }),

      getTotals: () => {
        const { items } = useCartStore.getState();
        const { delivery, promoCode } = get();
        return calculateOrderTotals(items, delivery.method as any, promoCode);
      },

      validateStep: (step) => {
        const { contact, delivery, billing } = get();
        if (step === "contact") {
          return contact.email.includes("@") && contact.phone.length >= 10;
        }
        if (step === "delivery") {
          return !!(delivery.method && delivery.firstName && delivery.lastName && delivery.line1 && delivery.city && delivery.province && delivery.postal);
        }
        if (step === "payment") {
          const { method } = billing;
          if (method === "card") {
            return !!(billing.cardholder && billing.cardNumber && billing.expiry && billing.cvc);
          }
          return true;
        }
        return true;
      },

      submitOrder: async () => {
        const { items } = useCartStore.getState();
        const { contact, delivery, billing, promoCode } = get();

        if (items.length === 0) {
          return { success: false, error: "Your cart is empty." };
        }

        const deliveryMethod = delivery.method ?? "standard";
        const deliveryDetails = buildDeliveryDetails(deliveryMethod, delivery, delivery.storeId);
        const billingDetails = buildBillingDetails(billing.method ?? "card", billing);
        const order = createOrder(items, deliveryDetails, billingDetails, promoCode);

        set({ isProcessing: true, processingStage: "processing", error: null });

        await sleep(800);
        set({ processingStage: "authorizing" });

        await sleep(1000);
        const result = await processPayment(order);

        if (!result.success) {
          set({ isProcessing: false, processingStage: null, error: result.error ?? "Payment failed. Please try again." });
          return { success: false, error: result.error };
        }

        set({ processingStage: "success" });
        await sleep(600);

        await addOrder(result.order);
        useCartStore.getState().clear();
        useUIStore.getState().addToast({ type: "success", title: "Order placed!", message: `Your donuts are being prepared. Order ${result.order.id}` });

        set({ isProcessing: false, processingStage: null, order: { id: result.order.id, success: true }, step: "review" });

        return { success: true, orderId: result.order.id };
      },

      reset: () => set(INITIAL_STATE),
    }),
    {
      name: "dh:checkout",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        contact: state.contact,
        delivery: state.delivery,
        billing: state.billing,
        promoCode: state.promoCode,
      }),
    },
  ),
);