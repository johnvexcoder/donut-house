"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function AboutPage() {
  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-4xl px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Link href="/">
            <Button variant="ghost" className="mb-6">
              <ArrowLeft className="h-4.5 w-4.5 mr-2" />
              Back to Home
            </Button>
          </Link>
          <h1 className="font-display text-4xl font-semibold text-foreground mb-6">Our Story</h1>
          <p className="text-muted leading-relaxed">
            Donut House was born from a simple idea: what if donuts could be both nostalgic and futuristic? We combine traditional brioche techniques with modern flavor innovations to create cosmic donuts that taste like the future.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
