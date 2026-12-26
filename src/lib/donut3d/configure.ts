import type { Product, SelectedVariants } from "@/types";
import { PALETTES } from "@/data/palettes";

// Maps the catalogue's option ids onto what the 3D donut can show.

const GLAZE_PALETTE: Record<string, string> = {
  stardust: "galaxy",
  blueberry: "blueberry",
  burnt: "caramel",
  caramel: "caramel",
  salted: "caramel",
  butter: "maple",
  honey: "maple",
  maple: "maple",
  cake: "birthday",
  choc: "chocolate",
  chocolate: "chocolate",
  milk: "chocolate",
  ganache: "chocolate",
  dark: "midnight",
  dark72: "midnight",
  cinnamon: "cinnamon",
  cnc: "cookies",
  coconut: "coconut",
  marsh: "coconut",
  marshmallow: "coconut",
  powder: "coconut",
  white: "coconut",
  whitechoc: "coconut",
  cream: "vanilla",
  vanilla: "vanilla",
  custard: "creme",
  cola: "raspberry",
  raspberry: "raspberry",
  triple: "raspberry",
  espresso: "hazelnut",
  hazelnut: "hazelnut",
  lavender: "lavender",
  lemon: "lemon",
  mango: "mango",
  matcha: "matcha",
  peach: "peach",
  pistachio: "pistachio",
  strawberry: "strawberry",
  ube: "ube",
};

const TOPPING_STYLE: Record<string, string> = {
  comet: "sprinkle",
  confetti: "sprinkle",
  rainbow: "sprinkle",
  sprinkles: "sprinkle",
  candle: "sprinkle",
  glitter: "glitter",
  sparkle: "glitter",
  quarkdust: "glitter",
  petals: "glitter",
  berries: "crumb",
  cherries: "crumb",
  crumb: "crumb",
  graham: "crumb",
  nibs: "crumb",
  pecan: "crumb",
  pistachios: "crumb",
  praline: "crumb",
  shards: "crumb",
  toffee: "crumb",
  coconut: "crumb",
  flakes: "crumb",
  fruit: "crumb",
  zest: "crumb",
  crystals: "crumb",
  cocoa: "sugar",
  bluepowder: "sugar",
  matchadust: "sugar",
  maple: "sugar",
  salt: "sugar",
  sour: "sugar",
  spicedust: "sugar",
  sugar: "sugar",
  torched: "sugar",
  plain: "none",
  ribbon: "none",
};

export function isBoxProduct(product: Product) {
  return product.category === "boxes" || product.category === "mini";
}

/** The look id (see lookFor) for a product with the chosen options. */
export function lookIdFor(product: Product, opts: SelectedVariants): string {
  const base = (product.images[0] ?? "vanilla").split("-")[0];
  const glaze = (opts.glaze && GLAZE_PALETTE[opts.glaze]) || base;
  const palette = PALETTES[glaze] ? glaze : base;
  const topping = opts.toppings;
  if (!topping) return palette;
  const style = TOPPING_STYLE[topping];
  if (!style) return palette;
  return `${palette}-${style}-${topping}`;
}

export function scaleFor(opts: SelectedVariants): number {
  if (opts.size === "mini") return 0.8;
  if (opts.size === "large") return 1.14;
  return 1;
}

export function boxCountFor(opts: SelectedVariants): 4 | 6 | 12 {
  if (opts.size === "half" || opts.size === "six") return 6;
  return 12;
}

const BOX_FLAVORS: Record<string, string[]> = {
  mixed: ["galaxy", "strawberry", "midnight"],
  galaxy: ["galaxy"],
  vanilla: ["vanilla"],
  classic: ["vanilla", "cinnamon", "lemon", "birthday", "maple", "chocolate"],
  choc: ["chocolate", "midnight", "hazelnut"],
  fruity: ["strawberry", "raspberry", "lemon", "mango", "blueberry"],
};

/** Look ids for every donut in a box product: [the front donut, ...the rest]. */
export function boxLooksFor(product: Product, opts: SelectedVariants): string[] {
  const flavors = (opts.glaze && BOX_FLAVORS[opts.glaze]) || product.images.map((i) => i.split("-")[0]);
  const style = opts.toppings ? TOPPING_STYLE[opts.toppings] : undefined;
  return flavors.map((f) => (style ? `${f}-${style}-${opts.toppings}` : f));
}
