"use client";

import { type HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/cn";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "text" | "circular" | "rectangular" | "card" | "product" | "donut";
  width?: string | number;
  height?: string | number;
  lines?: number;
}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  ({ variant = "text", width, height, lines, className, ...props }, ref) => {
    const base = "animate-shimmer rounded bg-surface relative overflow-hidden";

    if (variant === "donut") {
      return (
        <div ref={ref} className={cn(base, "aspect-square rounded-2xl", className)} style={{ width: width ?? "100%", height: height ?? "100%", ...props.style }} {...props} />
      );
    }

    if (variant === "card") {
      return (
        <div ref={ref} className={cn("space-y-3", className)} {...props}>
          <div className={cn(base, "aspect-[4/3] rounded-2xl")} />
          <div className={cn(base, "h-6 w-3/4 rounded")} />
          <div className={cn(base, "h-4 w-1/2 rounded")} />
          <div className={cn(base, "h-4 w-1/3 rounded")} />
          <div className="flex items-center gap-2">
            <div className={cn(base, "h-5 w-10 rounded-full")} />
            <div className={cn(base, "h-5 w-16 rounded-full")} />
          </div>
        </div>
      );
    }

    if (variant === "product") {
      return (
        <div ref={ref} className={cn("space-y-3", className)} {...props}>
          <div className={cn(base, "aspect-square rounded-2xl")} />
          <div className={cn(base, "h-5 w-5/6 rounded")} />
          <div className={cn(base, "h-4 w-2/3 rounded")} />
          <div className="flex items-center justify-between">
            <div className={cn(base, "h-6 w-20 rounded-full")} />
            <div className={cn(base, "h-6 w-16 rounded-full")} />
          </div>
        </div>
      );
    }

    if (variant === "circular") {
      return (
        <div
          ref={ref}
          className={cn(base, "rounded-full", className)}
          style={{ width: width ?? 40, height: height ?? 40, ...props.style }}
          {...props}
        />
      );
    }

    if (variant === "rectangular") {
      return (
        <div
          ref={ref}
          className={cn(base, "rounded-xl", className)}
          style={{ width: width ?? "100%", height: height ?? 16, ...props.style }}
          {...props}
        />
      );
    }

    if (lines && lines > 1) {
      return (
        <div ref={ref} className={cn("space-y-2", className)} {...props}>
          {Array.from({ length: lines }).map((_, i) => (
            <div
              key={i}
              className={cn(base, "rounded", i === lines - 1 && "w-3/4")}
              style={{ height: 12, width: i === lines - 1 ? "60%" : "100%" }}
            />
          ))}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(base, "rounded", className)}
        style={{ width: width ?? "100%", height: height ?? 12, ...props.style }}
        {...props}
      />
    );
  },
);

Skeleton.displayName = "Skeleton";

export const ProductCardSkeleton = () => (
  <div className="group card-surface rounded-2xl p-1 transition-all duration-300 hover:shadow-shadow-float">
    <div className="relative aspect-square rounded-xl overflow-hidden">
      <Skeleton variant="donut" />
    </div>
    <div className="mt-3 space-y-2">
      <Skeleton variant="text" width="80%" />
      <Skeleton variant="text" width="50%" />
      <div className="flex items-center justify-between">
        <Skeleton variant="text" width="40px" height="20px" />
        <Skeleton variant="text" width="50px" height="20px" />
      </div>
    </div>
  </div>
);

export const ProductGridSkeleton = ({ count = 8 }: { count?: number }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <ProductCardSkeleton key={i} />
    ))}
  </div>
);

export const BoxBuilderSkeleton = () => (
  <div className="space-y-4">
    <div className="grid grid-cols-3 gap-3">
      {Array.from({ length: 12 }).map((_, i) => (
        <Skeleton key={i} variant="donut" className="aspect-square rounded-xl" />
      ))}
    </div>
    <div className="space-y-2">
      <Skeleton variant="rectangular" height="8" width="40%" />
      <Skeleton variant="rectangular" height="8" width="60%" />
    </div>
  </div>
);