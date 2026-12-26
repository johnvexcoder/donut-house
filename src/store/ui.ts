import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type ToastType = "success" | "error" | "info" | "warning";

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

export interface DrawerState {
  cart: boolean;
  mobileNav: boolean;
  search: boolean;
  account: boolean;
}

export interface ModalState {
  login: boolean;
  register: boolean;
  productQuickView: string | null;
  confirm: { title: string; message: string; onConfirm: () => void } | null;
}

interface UIState {
  theme: "light" | "dark" | "system";
  toasts: Toast[];
  drawers: DrawerState;
  modals: ModalState;
  commandSearchOpen: boolean;
  isScrolled: boolean;
  reducedMotion: boolean;

  setTheme: (theme: "light" | "dark" | "system") => void;
  toggleTheme: () => void;
  applyTheme: () => void;

  addToast: (toast: Omit<Toast, "id">) => string;
  removeToast: (id: string) => void;
  clearToasts: () => void;

  openDrawer: (drawer: keyof DrawerState) => void;
  closeDrawer: (drawer: keyof DrawerState) => void;
  toggleDrawer: (drawer: keyof DrawerState) => void;
  closeAllDrawers: () => void;

  openModal: (modal: keyof ModalState, payload?: unknown) => void;
  closeModal: (modal: keyof ModalState) => void;
  closeAllModals: () => void;

  openCommandSearch: () => void;
  closeCommandSearch: () => void;
  getCommandSearchOpen: () => boolean;

  setScrolled: (scrolled: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
}

const INITIAL_DRAWERS: DrawerState = {
  cart: false,
  mobileNav: false,
  search: false,
  account: false,
};

const INITIAL_MODALS: ModalState = {
  login: false,
  register: false,
  productQuickView: null,
  confirm: null,
};

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      theme: "light",
      toasts: [],
      drawers: INITIAL_DRAWERS,
      modals: INITIAL_MODALS,
      commandSearchOpen: false,
      isScrolled: false,
      reducedMotion: false,

      setTheme: (theme) => {
        set({ theme });
        get().applyTheme();
      },

      toggleTheme: () => {
        const { theme } = get();
        const next = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
        set({ theme: next });
        get().applyTheme();
      },

      applyTheme: () => {
        const { theme } = get();
        // The brand is designed as a light, pink-box experience; dark is opt-in only.
        document.documentElement.classList.toggle("dark", theme === "dark");
        localStorage.setItem("dh:theme", theme);
      },

      addToast: (toast) => {
        const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        const newToast = { ...toast, id, duration: toast.duration ?? 4000 };
        set({ toasts: [...get().toasts, newToast] });
        if (newToast.duration && newToast.duration > 0) {
          setTimeout(() => get().removeToast(id), newToast.duration);
        }
        return id;
      },

      removeToast: (id) => {
        set({ toasts: get().toasts.filter((t) => t.id !== id) });
      },

      clearToasts: () => set({ toasts: [] }),

      openDrawer: (drawer) => set({ drawers: { ...get().drawers, [drawer]: true } }),
      closeDrawer: (drawer) => set({ drawers: { ...get().drawers, [drawer]: false } }),
      toggleDrawer: (drawer) => set({ drawers: { ...get().drawers, [drawer]: !get().drawers[drawer] } }),
      closeAllDrawers: () => set({ drawers: INITIAL_DRAWERS }),

      openModal: (modal, payload) => {
        const modals = { ...get().modals };
        if (modal === "productQuickView") modals[modal] = payload as string;
        else if (modal === "confirm") modals[modal] = payload as ModalState["confirm"];
        else modals[modal] = true;
        set({ modals });
      },

      closeModal: (modal) => {
        const modals = { ...get().modals };
        if (modal === "productQuickView") modals[modal] = null;
        else if (modal === "confirm") modals[modal] = null;
        else modals[modal] = false;
        set({ modals });
      },

      closeAllModals: () => set({ modals: INITIAL_MODALS }),

      openCommandSearch: () => set({ commandSearchOpen: true }),
      closeCommandSearch: () => set({ commandSearchOpen: false }),
      getCommandSearchOpen: () => get().commandSearchOpen,

      setScrolled: (scrolled) => set({ isScrolled: scrolled }),
      setReducedMotion: (reduced) => set({ reducedMotion: reduced }),
    }),
    {
      name: "dh:ui",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        theme: state.theme,
        reducedMotion: state.reducedMotion,
      }),
    },
  ),
);