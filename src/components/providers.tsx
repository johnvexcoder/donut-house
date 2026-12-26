"use client";

import { type ReactNode, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Toaster } from "@/components/ui/Toast";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { useUIStore } from "@/store/ui";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import { useSearchStore } from "@/store/search";
import { useRecentlyViewedStore } from "@/store/recentlyViewed";
import { useAccountStore } from "@/store/account";
import { useCheckoutStore } from "@/store/checkout";
import { useBoxBuilderStore } from "@/store/boxBuilder";
import { seedDemoAccount } from "@/lib/seed";

export function Providers({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const fullBleed = pathname === "/";
  const applyTheme = useUIStore((s) => s.applyTheme);
  const setReducedMotion = useUIStore((s) => s.setReducedMotion);
  const hydrateCart = useCartStore((s) => s.hydrate);
  const loadWishlist = useWishlistStore((s) => s.getProducts);
  const loadRecent = useRecentlyViewedStore((s) => s.getProducts);
  const loadAccount = useAccountStore((s) => s.load);
  const resetCheckout = useCheckoutStore((s) => s.reset);
  const resetBox = useBoxBuilderStore((s) => s.reset);

  useEffect(() => {
    applyTheme();
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, [applyTheme, setReducedMotion]);

  useEffect(() => {
    hydrateCart();
    loadWishlist();
    loadRecent();
    loadAccount();
    seedDemoAccount();
  }, [hydrateCart, loadWishlist, loadRecent, loadAccount]);

  useEffect(() => {
    resetCheckout();
    resetBox();
  }, [resetCheckout, resetBox]);

  return (
    <>
      <Header />
      <main id="main" className={fullBleed ? "flex-1" : "flex-1 pt-20"}>
        {children}
      </main>
      <CartDrawer />
      <Toaster />
      <Footer />
    </>
  );
}