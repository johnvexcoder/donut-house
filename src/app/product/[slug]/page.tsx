"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { getProductBySlug } from "@/data/products";
import { ProductView } from "@/components/product/ProductView";

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = getProductBySlug(slug);

  if (!product) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <h1 className="font-display text-4xl text-foreground">We don&rsquo;t make that one</h1>
        <p className="mt-3 text-lg text-foreground/70">This donut isn&rsquo;t on the menu. It may have been a seasonal flavor.</p>
        <Link href="/menu" className="mt-6 rounded-full bg-foreground px-7 py-3.5 font-semibold text-background hover:bg-secondary">
          See the menu
        </Link>
      </div>
    );
  }

  // Keyed so switching products resets the chosen options.
  return <ProductView key={product.id} product={product} />;
}
