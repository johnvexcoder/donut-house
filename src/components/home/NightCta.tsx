"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { DonutArt } from "@/components/ui/DonutArt";

export function NightCta() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "done">("idle");

  const submit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setState("error");
      return;
    }
    setState("done");
  };

  return (
    <section aria-labelledby="cta-title" className="px-3 py-16 sm:px-5 sm:py-24">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-[linear-gradient(135deg,#ffe3ea_0%,#fff1ea_55%,#fdf0f4_100%)] text-foreground ring-1 ring-border">
      <DonutArt paletteId="chocolate-glitter" size={340} animated className="pointer-events-none absolute -right-16 -top-10 hidden md:block lg:right-10" />
      <DonutArt paletteId="vanilla" size={220} className="pointer-events-none absolute -bottom-16 right-[28%] hidden rotate-12 lg:block" />

      <div className="relative px-6 py-16 sm:px-12 sm:py-20">
        <h2 id="cta-title" className="max-w-2xl font-display text-[clamp(2.6rem,6vw,5rem)] leading-[0.92] text-balance">
          Order by 9 PM, eat them tonight
        </h2>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-foreground/75">
          Same-day delivery from our shops in Makati, BGC, Quezon City and Pasay. Priority riders reach most addresses in 45 minutes. The late menu runs until 11 PM.
        </p>
        <Link
          href="/menu"
          className="mt-8 inline-flex h-14 items-center rounded-full bg-secondary px-8 text-base font-semibold text-white shadow-shadow-pop transition-transform hover:-translate-y-0.5"
        >
          Order for tonight
        </Link>

        <div className="mt-16 max-w-md border-t border-box-deep pt-8">
          <AnimatePresence mode="wait" initial={false}>
            {state === "done" ? (
              <motion.p
                key="done"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-3 text-lg"
                role="status"
              >
                <Check className="mt-1 h-5 w-5 flex-shrink-0" aria-hidden="true" />
                You are on the list. The next limited flavor lands in your inbox the day before it hits the counter.
              </motion.p>
            ) : (
              <motion.form key="form" exit={{ opacity: 0, y: -8 }} onSubmit={submit} noValidate>
                <label htmlFor="cta-email" className="font-semibold">
                  Hear about limited flavors first
                </label>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    id="cta-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (state === "error") setState("idle");
                    }}
                    placeholder="you@example.com"
                    aria-invalid={state === "error"}
                    aria-describedby={state === "error" ? "cta-email-error" : undefined}
                    className="h-12 flex-1 rounded-full border-2 border-border bg-surface px-5 text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
                  />
                  <button type="submit" className="h-12 rounded-full bg-foreground px-6 font-semibold text-background transition-colors hover:bg-secondary hover:text-white">
                    Sign up
                  </button>
                </div>
                {state === "error" && (
                  <p id="cta-email-error" className="mt-2 text-sm font-medium text-error">
                    Enter an email like name@example.com.
                  </p>
                )}
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
      </div>
    </section>
  );
}
