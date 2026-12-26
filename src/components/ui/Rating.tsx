"use client";

import { type HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/cn";

export interface RatingProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  interactive?: boolean;
  onRatingChange?: (value: number) => void;
}

export const Rating = forwardRef<HTMLDivElement, RatingProps>(
  ({ value, max = 5, size = "md", showValue = false, interactive = false, onRatingChange, className, ...props }, ref) => {
    const stars = Array.from({ length: max }, (_, i) => i + 1);
    const sizes = {
      sm: "h-3.5 w-3.5",
      md: "h-5 w-5",
      lg: "h-6 w-6",
    };

    return (
      <div
        ref={ref}
        className={cn("inline-flex items-center gap-0.5", interactive && "cursor-pointer", className)}
        role={interactive ? "radiogroup" : "img"}
        aria-label={`${value} out of ${max} stars`}
        {...props}
      >
        {stars.map((star) => {
          const filled = star <= value;
          const partial = !filled && star - 1 < value;
          return (
            <button
              key={star}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onRatingChange?.(star)}
              onKeyDown={(e) => {
                if (!interactive) return;
                if (e.key === "ArrowRight" && star < max) onRatingChange?.(star + 1);
                if (e.key === "ArrowLeft" && star > 1) onRatingChange?.(star - 1);
              }}
              className={cn(
                "flex-shrink-0 transition-transform duration-150",
                "hover:scale-110 active:scale-95",
                "focus:outline-none focus:ring-2 focus:ring-accent/50 focus:ring-offset-2",
                "disabled:opacity-50 disabled:cursor-not-allowed",
              )}
              aria-label={`${star} star${star !== 1 ? "s" : ""}`}
              aria-checked={filled}
              role="radio"
            >
              <svg className={sizes[size]} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              {partial && (
                <svg className={cn(sizes[size], "absolute inset-0")} viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              )}
            </button>
          );
        })}
        {showValue && (
          <span className={cn("ml-1.5 text-muted font-medium", { "text-xs": size === "sm", "text-sm": size === "md", "text-base": size === "lg" })}>
            {value.toFixed(1)}
          </span>
        )}
      </div>
    );
  },
);

Rating.displayName = "Rating";

export interface RatingDisplayProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  count?: number;
  size?: "sm" | "md" | "lg";
}

export const RatingDisplay = ({ value, max = 5, count, size = "md", className }: RatingDisplayProps) => {
  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <Rating value={value} max={max} size={size} />
      {count !== undefined && (
        <span className="text-sm text-muted">({count})</span>
      )}
    </div>
  );
};