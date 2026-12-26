"use client";

import { type ReactNode } from "react";
import { Providers } from "@/components/providers";

export function ProvidersWrapper({ children }: { children: ReactNode }) {
  return <Providers>{children}</Providers>;
}