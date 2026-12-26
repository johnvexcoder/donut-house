import { DEALS } from "@/data/content";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

export default function DealsPage() {
  return (
    <div className="min-h-screen bg-surface">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-2">Deals & Promos</h1>
        <p className="text-muted mb-8">Save on your favorite donuts</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {DEALS.map((deal) => (
            <div key={deal.slug} className="card-surface rounded-2xl p-6 flex items-center gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  {deal.badge && <Badge variant="hot" size="sm">{deal.badge}</Badge>}
                  <span className="font-semibold text-foreground text-lg">{deal.name}</span>
                </div>
                <p className="text-muted text-sm mb-3">{deal.description}</p>
                <p className="font-medium text-accent mb-4">Code: {deal.code}</p>
                <Link href={`/deals?code=${deal.code}`}>
                  <Button variant="outline" size="sm">Use Code</Button>
                </Link>
              </div>
              {deal.endsOn && (
                <div className="text-right text-sm text-muted">
                  <p>Expires: {deal.endsOn}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}