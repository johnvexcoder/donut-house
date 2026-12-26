"use client";

import { type HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/cn";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "error" | "info" | "premium" | "new" | "vegan" | "hot";
  size?: "sm" | "md" | "lg";
  dot?: boolean;
}

const variantStyles = {
  default: "bg-muted/20 text-muted dark:bg-muted/30",
  success: "bg-success/15 text-success dark:bg-success/20 border-success/30",
  warning: "bg-warning/15 text-warning dark:bg-warning/20 border-warning/30",
  error: "bg-error/15 text-error dark:bg-error/20 border-error/30",
  info: "bg-accent/15 text-accent dark:bg-accent/20 border-accent/30",
  premium: "bg-gradient-to-r from-gold/20 to-accent/20 text-gold dark:from-gold/30 dark:to-accent/30 border-gold/30",
  new: "bg-gradient-to-r from-berry/20 to-secondary/20 text-berry dark:from-berry/30 dark:to-secondary/30 border-berry/30",
  vegan: "bg-gradient-to-r from-mint/20 to-success/20 text-mint dark:from-mint/30 dark:to-success/30 border-mint/30",
  hot: "bg-gradient-to-r from-error/20 to-warning/20 text-error dark:from-error/30 dark:to-warning/30 border-error/30 animate-pulse",
};

const sizeStyles = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-1 text-sm",
  lg: "px-3 py-1.5 text-base",
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ children, variant = "default", size = "md", dot = false, className, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center gap-1.5 font-medium rounded-full border transition-colors",
          variantStyles[variant],
          sizeStyles[size],
          className,
        )}
        {...props}
      >
        {dot && <span className={cn("h-1.5 w-1.5 rounded-full", variantStyles[variant].replace("bg-", "bg-").replace("text-", "bg-"))} />}
        {children}
      </span>
    );
  },
);

Badge.displayName = "Badge";

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  removable?: boolean;
  onRemove?: () => void;
}

export const Tag = forwardRef<HTMLSpanElement, TagProps>(
  ({ children, removable, onRemove, className, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full bg-elevated border border-border px-3 py-1 text-sm font-medium text-foreground transition-colors",
          removable && "hover:bg-surface hover:border-primary/50 pr-2",
          className,
        )}
        {...props}
      >
        {children}
        {removable && (
          <button
            type="button"
            onClick={onRemove}
            className="flex h-5 w-5 items-center justify-center rounded-full text-muted hover:text-foreground hover:bg-background transition-colors"
            aria-label="Remove tag"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </span>
    );
  },
);

Tag.displayName = "Tag";