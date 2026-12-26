"use client";

import { cn } from "@/lib/cn";
import { getInitials } from "@/lib/format";

interface AvatarProps {
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  src?: string;
}

const SIZE_CLASSES = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-lg",
};

const GRADIENTS = [
  "from-primary to-accent",
  "from-berry to-accent",
  "from-gold to-accent",
  "from-success to-accent",
  "from-warning to-accent",
  "from-primary to-berry",
];

export function Avatar({ name, size = "md", className, src }: AvatarProps) {
  const initials = getInitials(name);
  const gradient = GRADIENTS[name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) % GRADIENTS.length];

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn("rounded-full object-cover", SIZE_CLASSES[size], className)}
      />
    );
  }

  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-full font-semibold text-primary-foreground",
        SIZE_CLASSES[size],
        `bg-gradient-to-br ${gradient}`,
        className,
      )}
      aria-label={name}
    >
      {initials}
    </div>
  );
}