"use client";

import { type HTMLAttributes, useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { PALETTES } from "@/data/palettes";

interface DonutArtProps extends HTMLAttributes<HTMLDivElement> {
  paletteId: string;
  variant?: "default" | "sprinkle" | "glitter" | "crumb" | "swirl" | "glaze-only";
  size?: number;
  className?: string;
  animated?: boolean;
  showBite?: boolean;
  /** Fill the parent instead of using a fixed pixel size. */
  fill?: boolean;
  alt?: string;
}

/**
 * A real 3D-rendered donut. Each flavor is modelled and lit in WebGL once,
 * then shown as an image, so a grid of 30 donuts costs one GPU context.
 */
export function DonutArt({
  paletteId,
  variant = "default",
  size = 120,
  className,
  animated = false,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  showBite: _showBite,
  fill = false,
  alt = "",
  style,
  ...props
}: DonutArtProps) {
  const [src, setSrc] = useState<string | null>(null);
  const base = PALETTES[paletteId.split("-")[0]] ?? PALETTES.vanilla;

  useEffect(() => {
    let live = true;
    import("@/lib/donut3d/snapshot")
      .then(({ getDonutImage, supportsWebGL }) => {
        if (!supportsWebGL()) return null;
        return getDonutImage(paletteId, variant === "default" ? undefined : variant);
      })
      .then((url) => {
        if (live && url) setSrc(url);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [paletteId, variant]);

  return (
    <div
      className={cn("relative flex-shrink-0 select-none", animated && "animate-float", className)}
      style={fill ? { width: "100%", height: "100%", ...style } : { width: size, height: size, maxWidth: "100%", ...style }}
      {...props}
    >
      {/* Placeholder ring in the flavor's glaze while the render is prepared */}
      <div
        aria-hidden="true"
        className={cn("absolute inset-[14%] rounded-full transition-opacity duration-500", src ? "opacity-0" : "opacity-100 animate-pulse")}
        style={{
          background: `radial-gradient(circle at 50% 50%, transparent 24%, ${base.glaze} 26%, ${base.glazeLight} 48%, ${base.dough} 64%, transparent 66%)`,
          transform: "scaleY(0.62)",
        }}
      />
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="donut-img absolute inset-0 h-full w-full object-contain"
          role={alt ? undefined : "presentation"}
        />
      )}
    </div>
  );
}
