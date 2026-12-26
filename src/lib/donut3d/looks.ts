import { PALETTES, type Palette } from "@/data/palettes";
import { hashString } from "./noise";

export type Topping = "sprinkle" | "glitter" | "crumb" | "drizzle" | "sugar" | "none";

export interface DonutLook {
  key: string;
  base: string;
  glaze: string;
  glazeLight: string;
  glazeDeep: string;
  /** 0..1 — how strongly the glaze is marbled between its tones */
  marble: number;
  doughBand: string;
  doughFried: string;
  toppingColors: string[];
  topping: Topping;
  drizzle: string;
  seed: number;
}

/** What each flavor is finished with when no variant is named. */
const DEFAULT_TOPPING: Record<string, Topping> = {
  galaxy: "glitter",
  strawberry: "sprinkle",
  birthday: "sprinkle",
  vanilla: "sprinkle",
  blueberry: "sprinkle",
  cookies: "crumb",
  pistachio: "crumb",
  hazelnut: "crumb",
  coconut: "crumb",
  smore: "crumb",
  creme: "sugar",
  cinnamon: "sugar",
  caramel: "drizzle",
  chocolate: "drizzle",
  matcha: "drizzle",
  mango: "drizzle",
  raspberry: "drizzle",
  ube: "drizzle",
  maple: "drizzle",
  midnight: "glitter",
  lemon: "glitter",
  peach: "glitter",
  lavender: "glitter",
};

const DRIZZLE: Record<string, string> = {
  caramel: "#7a3d17",
  chocolate: "#f3e2cc",
  midnight: "#f3e2cc",
  smore: "#fbf3e6",
  matcha: "#fdf8ec",
  mango: "#ff8a3d",
  raspberry: "#fff2ee",
  ube: "#fff6e8",
  maple: "#6e3a1a",
  hazelnut: "#f3e2cc",
  cookies: "#2a1a12",
};

const MARBLE: Record<string, number> = {
  galaxy: 1,
  midnight: 0.7,
  blueberry: 0.55,
  ube: 0.5,
  lavender: 0.5,
  raspberry: 0.45,
};

const VARIANT_TOPPING: Record<string, Topping> = {
  glitter: "glitter",
  sprinkle: "sprinkle",
  crumb: "crumb",
  swirl: "drizzle",
  drizzle: "drizzle",
  sugar: "sugar",
  none: "none",
  "glaze-only": "none",
};

/** Colors for specific toppings from the product options, keyed by option id. */
const TOPPING_COLORS: Record<string, string[]> = {
  berries: ["#c8213f", "#e04a6a", "#8a1730"],
  cherries: ["#9e1230", "#c8213f", "#6a0c20"],
  pistachios: ["#8fb25a", "#b8cf7a", "#6d8a3e"],
  nibs: ["#3a2015", "#5a3322"],
  crumb: ["#3a2015", "#5a3322", "#2a160d"],
  cocoa: ["#4a2a1a", "#3a2015"],
  pecan: ["#a0602a", "#c98a4a", "#7a4420"],
  praline: ["#a0602a", "#d9a05a", "#7a4420"],
  toffee: ["#b8732e", "#d99a4a", "#8a5020"],
  coconut: ["#fffaf2", "#f4ead8", "#ffffff"],
  flakes: ["#fffaf2", "#f4ead8", "#ffffff"],
  matchadust: ["#6f9a45", "#8fb25a"],
  bluepowder: ["#6a5ad0", "#8f7ae8"],
  zest: ["#ffd84a", "#f2b31d", "#fff1a0"],
  fruit: ["#ff9a5a", "#ffb37a", "#f27a3a"],
  shards: ["#2a1a12", "#f3ece2", "#2a1a12"],
  graham: ["#c98a4a", "#a8692e", "#dca468"],
  salt: ["#ffffff", "#f1f1f1"],
  crystals: ["#5a3322", "#8a5a34"],
  maple: ["#c98a4a", "#e0a868"],
  sour: ["#fff3a0", "#ffd1e8", "#ffffff"],
  spicedust: ["#b4673a", "#8a4a22"],
  torched: ["#8a4a1c", "#c98a3a"],
  petals: ["#e88ab0", "#c9a2ff", "#ffffff"],
  rainbow: ["#ff5f86", "#6fe0ff", "#ffd166", "#8fd0b0", "#c995ff", "#ffffff"],
  confetti: ["#ff5f86", "#6fe0ff", "#ffd166", "#8fd0b0", "#c995ff"],
};

function mixHex(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift: number) => Math.round(((pa >> shift) & 255) * (1 - t) + ((pb >> shift) & 255) * t);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, "0")}`;
}

/**
 * Turns a palette id used across the catalogue ("galaxy", "chocolate-crumb", "berry-swirl")
 * into everything the 3D builder needs.
 */
export function lookFor(paletteId: string, variant?: string): DonutLook {
  // "<palette>[-<topping style>[-<topping option id>]]", e.g. "galaxy-glitter", "matcha-crumb-pistachios"
  const [base, style = "", toppingId = ""] = paletteId.split("-");
  const palette: Palette = PALETTES[base] ?? PALETTES.vanilla;
  const variantKey = style || (variant && variant !== "default" ? variant : "");
  const topping = VARIANT_TOPPING[variantKey] ?? DEFAULT_TOPPING[palette.id] ?? "sprinkle";
  const custom = TOPPING_COLORS[toppingId];

  return {
    key: `${palette.id}:${topping}`,
    base: palette.id,
    glaze: palette.glaze,
    glazeLight: palette.glazeLight,
    glazeDeep: palette.id === "galaxy" ? "#1d1450" : mixHex(palette.glaze, palette.holeShadow, 0.45),
    marble: MARBLE[palette.id] ?? 0.32,
    doughBand: mixHex(palette.dough, "#f6dcae", 0.4),
    doughFried: mixHex(palette.doughDark, "#8a4214", 0.68),
    toppingColors: custom
      ? custom
      : topping === "crumb"
        ? [mixHex(palette.doughDark, "#6b3a1a", 0.35), palette.sprinkles[0], mixHex(palette.dough, "#ffffff", 0.2)]
        : topping === "sugar"
          ? ["#fffaf2", "#fff3e0"]
          : palette.sprinkles,
    topping,
    drizzle: DRIZZLE[palette.id] ?? palette.accent,
    seed: hashString(paletteId) % 100000,
  };
}
