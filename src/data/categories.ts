import type { Category } from "@/types";
import { PRODUCTS } from "./products";

export const CATEGORIES: Category[] = [
  {
    slug: "signature",
    name: "Signature",
    emoji: "🌌",
    description: "Our flagship glazes and the donuts that made the House famous.",
    image: "galaxy",
  },
  {
    slug: "filled",
    name: "Filled",
    emoji: "🍯",
    description: "Tunnels and cores packed with custards, creams and jams.",
    image: "creme",
  },
  {
    slug: "chocolate",
    name: "Chocolate",
    emoji: "🍫",
    description: "From deep midnight coatings to molten ganache centres.",
    image: "chocolate",
  },
  {
    slug: "fruity",
    name: "Fruity",
    emoji: "🍓",
    description: "Bright, tart and jam-packed fruit-forward rings.",
    image: "strawberry",
  },
  {
    slug: "classics",
    name: "Classics",
    emoji: "🍩",
    description: "The timeless rings that built every bakery's reputation.",
    image: "vanilla",
  },
  {
    slug: "vegan",
    name: "Vegan",
    emoji: "🌱",
    description: "Soft plant-based brioche, big on flavour, zero compromise.",
    image: "matcha",
  },
  {
    slug: "premium",
    name: "Premium",
    emoji: "✨",
    description: "Small-batch, high-cost ingredients for the serious donut lover.",
    image: "pistachio",
  },
  {
    slug: "seasonal",
    name: "Seasonal",
    emoji: "🍑",
    description: "Limited drops that only hang around while supplies last.",
    image: "birthday",
  },
  {
    slug: "mini",
    name: "Mini Donuts",
    emoji: "🪐",
    description: "Bite-size cosmic rings, dangerously easy to finish.",
    image: "blueberry",
  },
  {
    slug: "boxes",
    name: "Donut Boxes",
    emoji: "🎁",
    description: "Curated boxes built for sharing, gifting and celebrating.",
    image: "birthday",
  },
].map((category) => ({
  ...category,
  count: PRODUCTS.filter((product) => product.category === category.slug).length,
}));