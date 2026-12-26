import { Star } from "lucide-react";
import { TESTIMONIALS } from "@/data/content";
import { PRODUCTS } from "@/data/products";

const TOTAL = PRODUCTS.reduce((n, p) => n + p.reviewCount, 0);
const AVERAGE = PRODUCTS.reduce((n, p) => n + p.rating * p.reviewCount, 0) / TOTAL;

export function Reviews() {
  const picks = TESTIMONIALS.slice(0, 3);
  return (
    <section aria-labelledby="reviews-title" className="bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="reviews-title" className="font-display text-[clamp(2.4rem,5vw,4rem)] leading-[0.95] text-foreground">
            What regulars say
          </h2>
          <p className="flex items-center gap-2 text-foreground/80">
            <span className="flex text-gold" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-5 w-5 fill-current" />
              ))}
            </span>
            <span>
              <strong className="text-foreground">{AVERAGE.toFixed(1)}</strong> average from {TOTAL.toLocaleString("en-US")} reviews
            </span>
          </p>
        </div>

        <div className="mt-14 grid gap-12 md:grid-cols-3 md:gap-10">
          {picks.map((t) => (
            <figure key={t.id} className="flex flex-col">
              <span aria-hidden="true" className="font-display text-7xl leading-[0.6] text-secondary">
                “
              </span>
              <blockquote className="mt-4 text-xl leading-relaxed text-foreground text-pretty">{t.quote}</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-5">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-box font-semibold text-foreground">{t.initials}</span>
                <span>
                  <span className="block font-semibold text-foreground">{t.author}</span>
                  <span className="text-sm text-muted">{t.role.replace("·", ",")}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
