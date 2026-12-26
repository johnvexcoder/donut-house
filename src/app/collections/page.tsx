import { DonutArt } from "@/components/ui/DonutArt";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";

const COLLECTIONS_DATA = [
  { slug: "featured", name: "Featured", description: "Our best-selling donuts", accent: "galaxy", count: 12 },
  { slug: "seasonal", name: "Seasonal", description: "Limited edition flavors", accent: "berry", count: 8 },
  { slug: "vegan", name: "Vegan", description: "Plant-based deliciousness", accent: "mint", count: 6 },
  { slug: "new", name: "New Arrivals", description: "Try our latest creations", accent: "gold", count: 5 },
];

export default function CollectionsPage() {
  return (
    <div className="min-h-screen bg-surface">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-2">Collections</h1>
        <p className="text-muted mb-8">Curated themed selections for every occasion</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {COLLECTIONS_DATA.map((collection) => (
            <Link key={collection.slug} href={`/menu?collection=${collection.slug}`}>
              <div className="card-surface rounded-2xl overflow-hidden hover:shadow-shadow-float transition-all duration-300">
                <div className="aspect-[16/9] overflow-hidden bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center p-8">
                  <DonutArt paletteId={collection.accent} size={200} />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-foreground text-lg">{collection.name}</h3>
                    <Badge variant="info" size="sm">{collection.count} items</Badge>
                  </div>
                  <p className="text-sm text-muted">{collection.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}