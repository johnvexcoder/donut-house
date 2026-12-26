import type { Metadata, Viewport } from "next";
import { Bagel_Fat_One, Hanken_Grotesk } from "next/font/google";
import { ProvidersWrapper } from "./providers";
import "./globals.css";

const bagel = Bagel_Fat_One({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bagel",
  weight: "400",
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-hanken",
});

export const metadata: Metadata = {
  title: {
    default: "Donut House — Glazed this morning, at your door tonight",
    template: "%s | Donut House",
  },
  description: "Premium cosmic donuts, custom boxes, and same-day delivery. Experience the future of donuts with our signature Galaxy Glaze, stellar seasonal collections, and build-your-own dozen.",
  keywords: ["donuts", "bakery", "dessert", "delivery", "custom boxes", "vegan donuts", "gift boxes", "Manila", "Makati", "BGC"],
  authors: [{ name: "Donut House" }],
  creator: "Donut House",
  publisher: "Donut House",
  formatDetection: { email: false, address: false, telephone: false },
  metadataBase: new URL("https://johnvexcoder.github.io/donut-house/"),
  openGraph: {
    type: "website",
    locale: "en_PH",
    url: "https://johnvexcoder.github.io/donut-house/",
    siteName: "Donut House",
    title: "Donut House — Donuts from the Future. Made Fresh Today.",
    description: "Premium cosmic donuts, custom boxes, and same-day delivery. Experience the future of donuts.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Donut House — Donuts from the Future. Made Fresh Today.",
    description: "Premium cosmic donuts, custom boxes, and same-day delivery.",
    creator: "@donuthouse",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFF7F5" },
    { media: "(prefers-color-scheme: dark)", color: "#FFF7F5" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${bagel.variable} ${hanken.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ProvidersWrapper>{children}</ProvidersWrapper>
      </body>
    </html>
  );
}