"use client";

import { Fragment, type ReactNode, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/cn";
import { X } from "lucide-react";

type DrawerSide = "left" | "right" | "bottom";

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  side?: DrawerSide;
  size?: "sm" | "md" | "lg" | "full";
  title?: string;
  showCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
  className?: string;
}

const sideStyles = {
  left: "left-0",
  right: "right-0",
  bottom: "bottom-0 left-0 right-0",
};

const sizeStyles = {
  sm: "w-72 sm:w-80",
  md: "w-80 sm:w-96",
  lg: "w-96 sm:w-[32rem]",
  full: "w-full max-w-full",
  bottom: "h-[60vh] max-h-[85vh]",
};

const animateStyles = {
  left: { initial: { x: -300, opacity: 0 }, animate: { x: 0, opacity: 1 }, exit: { x: -300, opacity: 0 } },
  right: { initial: { x: 300, opacity: 0 }, animate: { x: 0, opacity: 1 }, exit: { x: 300, opacity: 0 } },
  bottom: { initial: { y: 300, opacity: 0 }, animate: { y: 0, opacity: 1 }, exit: { y: 300, opacity: 0 } },
};

export function Drawer({
  isOpen,
  onClose,
  children,
  side = "right",
  size = "md",
  title,
  showCloseButton = true,
  closeOnOverlayClick = true,
  className,
}: DrawerProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement;
      document.body.style.overflow = "hidden";
      contentRef.current?.focus();
    } else {
      document.body.style.overflow = "";
      previousActiveElement.current?.focus();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const focusable = contentRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const drawerContent = (
    <AnimatePresence mode="wait">
      {isOpen && (
        <Fragment>
          <motion.div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeOnOverlayClick ? onClose : undefined}
            aria-hidden="true"
          />
          <motion.div
            ref={contentRef}
            className={cn(
              "fixed z-50 flex flex-col bg-surface shadow-shadow-float border border-border",
              sideStyles[side],
              sizeStyles[size],
              side === "bottom" ? "rounded-t-2xl" : "rounded-s-2xl h-full",
              className,
            )}
            initial={animateStyles[side].initial}
            animate={animateStyles[side].animate}
            exit={animateStyles[side].exit}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? "drawer-title" : undefined}
            tabIndex={-1}
          >
            {(title || showCloseButton) && (
              <div className="flex items-center justify-between gap-4 p-4 border-b border-border">
                {title && <h2 id="drawer-title" className="text-lg font-semibold text-foreground">{title}</h2>}
                {showCloseButton && (
                  <button
                    onClick={onClose}
                    className="flex-shrink-0 flex h-9 w-9 items-center justify-center rounded-xl text-muted hover:text-foreground hover:bg-background transition-colors"
                    aria-label="Close drawer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}
            <div className="flex-1 overflow-y-auto p-4">{children}</div>
          </motion.div>
        </Fragment>
      )}
    </AnimatePresence>
  );

  if (typeof window === "undefined") return null;
  return createPortal(drawerContent, document.body);
}