import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Product, CartOptions } from "@/types";
import { getProductById } from "@/data/products";

export interface BoxSlot {
  id: string;
  productId: string | null;
  options: CartOptions;
}

export type BoxSize = 4 | 6 | 8 | 12 | 24;

const BOX_SIZES: { size: BoxSize; label: string; price: number }[] = [
  { size: 4, label: "Box of 4", price: 0 },
  { size: 6, label: "Box of 6", price: 0 },
  { size: 8, label: "Box of 8", price: 0 },
  { size: 12, label: "Box of 12", price: 0 },
  { size: 24, label: "Box of 24", price: 0 },
];

const DEFAULT_OPTIONS: CartOptions = {
  size: "regular",
  glaze: undefined,
  filling: "none",
  toppings: "plain",
};

interface BoxBuilderState {
  size: BoxSize;
  slots: BoxSlot[];
  step: "size" | "pick" | "customize" | "review";
  selectedSlotIndex: number | null;

  setSize: (size: BoxSize) => void;
  setStep: (step: BoxBuilderState["step"]) => void;
  nextStep: () => void;
  prevStep: () => void;

  addDonut: (productId: string, slotIndex?: number) => void;
  removeDonut: (slotIndex: number) => void;
  updateSlotOptions: (slotIndex: number, options: Partial<CartOptions>) => void;
  setSelectedSlot: (index: number | null) => void;
  clearBox: () => void;
  fillRemaining: () => void;
  randomize: () => void;

  getFilledCount: () => number;
  getEmptyCount: () => number;
  getTotalPrice: () => number;
  getSlotsWithProducts: () => (BoxSlot & { product: Product })[];
  canProceed: () => boolean;
  reset: () => void;
}

function createEmptySlots(size: BoxSize): BoxSlot[] {
  return Array.from({ length: size }, (_, i) => ({
    id: `slot_${i}`,
    productId: null,
    options: { ...DEFAULT_OPTIONS },
  }));
}

const INITIAL_SIZE: BoxSize = 12;

export const useBoxBuilderStore = create<BoxBuilderState>()(
  persist(
    (set, get) => ({
      size: INITIAL_SIZE,
      slots: createEmptySlots(INITIAL_SIZE),
      step: "size",
      selectedSlotIndex: null,

      setSize: (size) => {
        const current = get();
        const newSlots = createEmptySlots(size);
        const filled = Math.min(current.slots.filter((s) => s.productId).length, size);
        for (let i = 0; i < filled; i++) {
          newSlots[i] = current.slots[i];
        }
        set({ size, slots: newSlots, step: "pick", selectedSlotIndex: filled < size ? filled : null });
      },

      setStep: (step) => set({ step }),

      nextStep: () => {
        const { step } = get();
        const steps: BoxBuilderState["step"][] = ["size", "pick", "customize", "review"];
        const idx = steps.indexOf(step);
        if (idx < steps.length - 1 && get().canProceed()) set({ step: steps[idx + 1] });
      },

      prevStep: () => {
        const { step } = get();
        const steps: BoxBuilderState["step"][] = ["size", "pick", "customize", "review"];
        const idx = steps.indexOf(step);
        if (idx > 0) set({ step: steps[idx - 1] });
      },

      addDonut: (productId, slotIndex) => {
        const { slots } = get();
        const targetIndex = slotIndex ?? slots.findIndex((s) => !s.productId);
        if (targetIndex === -1 || targetIndex >= slots.length) return;
        const newSlots = [...slots];
        newSlots[targetIndex] = { ...newSlots[targetIndex], productId, options: { ...DEFAULT_OPTIONS } };
        set({ slots: newSlots, selectedSlotIndex: targetIndex });
      },

      removeDonut: (slotIndex) => {
        const { slots } = get();
        const newSlots = [...slots];
        newSlots[slotIndex] = { ...newSlots[slotIndex], productId: null, options: { ...DEFAULT_OPTIONS } };
        set({ slots: newSlots });
      },

      updateSlotOptions: (slotIndex, options) => {
        const { slots } = get();
        const newSlots = [...slots];
        newSlots[slotIndex] = { ...newSlots[slotIndex], options: { ...newSlots[slotIndex].options, ...options } };
        set({ slots: newSlots });
      },

      setSelectedSlot: (index) => set({ selectedSlotIndex: index }),

      clearBox: () => set({ slots: createEmptySlots(get().size), selectedSlotIndex: 0 }),

      fillRemaining: () => {
        const { slots, size } = get();
        const emptyIndices = slots.map((s, i) => (s.productId ? -1 : i)).filter((i) => i >= 0);
        if (emptyIndices.length === 0) return;
        const featured = [
          "galaxy-glaze",
          "strawberry-nebula",
          "midnight-cocoa",
          "vanilla-orbit",
          "salted-caramel-eclipse",
          "pistachio-matrix",
          "raspberry-nova",
          "cookies-cream-reactor",
        ];
        let idx = 0;
        const newSlots = [...slots];
        for (const i of emptyIndices) {
          newSlots[i] = { ...newSlots[i], productId: featured[idx % featured.length], options: { ...DEFAULT_OPTIONS } };
          idx++;
        }
        set({ slots: newSlots });
      },

      randomize: () => {
        const { slots, size } = get();
        const allProducts = [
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
        const newSlots = slots.map(() => ({
          id: `slot_${Math.random().toString(36).slice(2, 8)}`,
          productId: allProducts[Math.floor(Math.random() * allProducts.length)],
          options: { ...DEFAULT_OPTIONS },
        }));
        set({ slots: newSlots });
      },

      getFilledCount: () => get().slots.filter((s) => s.productId).length,

      getEmptyCount: () => get().slots.filter((s) => !s.productId).length,

      getTotalPrice: () => {
        const { slots, size } = get();
        let total = 0;
        for (const slot of slots) {
          if (!slot.productId) continue;
          const product = getProductById(slot.productId);
          if (product) {
            const price = product.price + (slot.options?.size === "large" ? 25 : 0);
            total += price;
          }
        }
        return total;
      },

      getSlotsWithProducts: () => {
        return get().slots
          .filter((s) => s.productId)
          .map((s) => ({ ...s, product: getProductById(s.productId!)! }))
          .filter((s) => s.product);
      },

      canProceed: () => {
        const { step, slots, size } = get();
        if (step === "size") return true;
        if (step === "pick") return slots.filter((s) => s.productId).length > 0;
        if (step === "customize") return slots.filter((s) => s.productId).length === size;
        return true;
      },

      reset: () => set({ size: INITIAL_SIZE, slots: createEmptySlots(INITIAL_SIZE), step: "size", selectedSlotIndex: null }),
    }),
    {
      name: "dh:boxBuilder",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        size: state.size,
        slots: state.slots,
        step: state.step,
      }),
    },
  ),
);