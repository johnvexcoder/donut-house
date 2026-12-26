"use client";

import { Fragment, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/cn";
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from "lucide-react";
import { useUIStore } from "@/store/ui";

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

const iconColors = {
  success: "text-success",
  error: "text-error",
  info: "text-accent",
  warning: "text-warning",
};

const bgColors = {
  success: "bg-success/10 border-success/20",
  error: "bg-error/10 border-error/20",
  info: "bg-accent/10 border-accent/20",
  warning: "bg-warning/10 border-warning/20",
};

interface ToastItemProps {
  toast: {
    id: string;
    type: "success" | "error" | "info" | "warning";
    title: string;
    message?: string;
  };
  onClose: (id: string) => void;
}

function ToastItem({ toast, onClose }: ToastItemProps) {
  const Icon = icons[toast.type];
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <AnimatePresence mode="wait">
      {mounted && (
        <motion.div
          key={toast.id}
          initial={{ x: 400, opacity: 0, scale: 0.95 }}
          animate={{ x: 0, opacity: 1, scale: 1 }}
          exit={{ x: 400, opacity: 0, scale: 0.95 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className={cn(
            "flex items-start gap-3 p-4 rounded-xl border shadow-shadow-float",
            bgColors[toast.type],
            "min-w-[300px] max-w-md",
          )}
          role="alert"
          aria-live="polite"
        >
          <span className={cn("flex-shrink-0 mt-0.5", iconColors[toast.type])}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-foreground">{toast.title}</p>
            {toast.message && <p className="mt-0.5 text-sm text-muted">{toast.message}</p>}
          </div>
          <button
            onClick={() => onClose(toast.id)}
            className="flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:text-foreground hover:bg-background/50 transition-colors"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Toaster() {
  const { toasts, removeToast } = useUIStore();

  if (toasts.length === 0) return null;

  const toasterContent = (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col-reverse gap-3 pointer-events-none lg:bottom-8 lg:right-8">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={removeToast} />
        ))}
      </AnimatePresence>
    </div>
  );

  if (typeof window === "undefined") return null;
  return createPortal(toasterContent, document.body);
}