"use client";

import { type HTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";
import { formatPrice } from "@/lib/format";

interface PriceProps extends HTMLAttributes<HTMLSpanElement> {
  amount: number;
  originalAmount?: number;
  size?: "sm" | "md" | "lg" | "xl";
  showCurrency?: boolean;
  currency?: string;
  className?: string;
}

const sizeStyles = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
  xl: "text-xl",
};

export function Price({ amount, originalAmount, size = "md", showCurrency = true, currency = "PHP", className, ...props }: PriceProps) {
  const formatted = formatPrice(amount, currency);
  const originalFormatted = originalAmount ? formatPrice(originalAmount, currency) : null;
  const hasDiscount = originalAmount && originalAmount > amount;

  return (
    <span className={cn("inline-flex items-baseline gap-2", sizeStyles[size], className)} {...props}>
      <span className={cn("font-semibold text-foreground", hasDiscount && "text-accent")}>{formatted}</span>
      {originalFormatted && (
        <span className={cn("text-muted line-through", hasDiscount ? "" : "text-foreground")}>{originalFormatted}</span>
      )}
      {hasDiscount && originalAmount && (
        <Badge variant="new" size="sm">
          Save {formatPrice(originalAmount - amount, currency)}
        </Badge>
      )}
    </span>
  );
}

export function PriceRange({ min, max, size = "md", currency = "PHP", className }: { min: number; max: number; size?: "sm" | "md" | "lg" | "xl"; currency?: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline gap-1", sizeStyles[size], className)}>
      <span className="font-medium text-foreground">{formatPrice(min, currency)}</span>
      <span className="text-muted">–</span>
      <span className="font-medium text-foreground">{formatPrice(max, currency)}</span>
    </span>
  );
}

export function UnitPrice({ amount, unit = "each", currency = "PHP", className }: { amount: number; unit?: string; currency?: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline gap-1 text-sm text-muted", className)}>
      <Price amount={amount} size="sm" currency={currency} />
      <span>/ {unit}</span>
    </span>
  );
}