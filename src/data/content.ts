import type { Collection, DealsGroup, MockStore, SocialPost, Testimonial } from "@/types";

export const COLLECTIONS: Collection[] = [
  {
    slug: "cosmic",
    name: "Cosmic Collection",
    tagline: "Donuts forged in the dark between stars.",
    description:
      "A limited universe of our most theatrical donuts — galaxy glazes, comet sprinkles and stardust finishes. Once a batch sells out, the collection leaves the menu until the next meteor shower.",
    image: "galaxy",
    accent: "#6d5bd6",
    productSlugs: [
      "galaxy-glaze",
      "strawberry-nebula",
      "midnight-cocoa",
      "salted-caramel-eclipse",
      "raspberry-nova",
      "cookies-cream-reactor",
    ],
  },
  {
    slug: "bestsellers",
    name: "The Bestsellers",
    tagline: "The twelve that keep the ovens running.",
    description:
      "Every morning, these twelve outsell the rest of the menu combined. If it's your first order with us, start here — you'll understand why people queue.",
    image: "chocolate",
    accent: "#e89f3d",
    productSlugs: [
      "galaxy-glaze",
      "vanilla-orbit",
      "birthday-supernova",
      "salted-caramel-eclipse",
      "classic-dozen-box",
      "cinnamon-comet",
      "dark-chocolate-void",
      "midnight-cocoa",
      "strawberry-nebula",
      "cookies-cream-reactor",
      "mini-cosmic-dozen",
      "creme-brulee-halo",
    ],
  },
  {
    slug: "plant-based",
    name: "Plant-Powered Orbit",
    tagline: "100% vegan, 0% compromise.",
    description:
      "Our vegan line is proof the future of donuts has no dairy. Coconut cream, oat milk and a full day of proofing do the work — the flavour does the talking.",
    image: "matcha",
    accent: "#6fbf8f",
    productSlugs: ["matcha-moon", "ube-twilight", "coconut-orbit-ring", "peach-glaze-prism"],
  },
  {
    slug: "midnight",
    name: "Midnight Menu",
    tagline: "For the cravings after the lights go down.",
    description:
      "Our late-night lineup: the rich, the chocolate, and the frankly indulgent. Available for delivery until the last oven cools.",
    image: "chocolate",
    accent: "#241a12",
    productSlugs: [
      "midnight-cocoa",
      "dark-chocolate-void",
      "smore-impact-crater",
      "creme-brulee-halo",
      "espresso-comet",
      "double-chocolate-quark",
    ],
  },
];

export const DEALS: DealsGroup[] = [
  {
    slug: "buy6-get1",
    name: "Buy 6, Get 1 Free",
    tagline: "Seven donuts. Six prices.",
    description:
      "Add any six full-size donuts to your box and the seventh is on us. Auto-applies with code at checkout — the most popular way to end a week here.",
    image: "vanilla",
    code: "B6G1",
    badge: "Most Popular",
    featured: true,
  },
  {
    slug: "weekend-box",
    name: "The Weekend Box",
    tagline: "Twelve donuts for lazy mornings.",
    description:
      "A curated dozen of weekend favourites delivered before 10am Saturday. Stack the code on top for free delivery.",
    image: "birthday",
    code: "WEEKEND15",
    badge: "Weekend Only",
    featured: true,
  },
  {
    slug: "student",
    name: "Student Fuel Deal",
    tagline: "Midterms demand donuts.",
    description:
      "Verified students get 15% off every order, every day, all year. Bring your campus card to any counter or verify your email at checkout.",
    image: "blueberry",
    code: "STUDENT15",
  },
  {
    slug: "birthday-reward",
    name: "Birthday Reward",
    tagline: "A free dozen on us.",
    description:
      "Members of Donut Points get a free Classic Dozen Box in their birthday month. Our gift to the day you were born.",
    image: "strawberry",
    code: "BDAY12",
    badge: "Members Only",
  },
  {
    slug: "cosmic-bundle",
    name: "Cosmic Collection Bundle",
    tagline: "The whole galaxy in one box.",
    description:
      "Six Cosmic Collection donuts in a galaxy-print keepsake box, with a tube of stardust sprinkles to finish them yourself. Save 20% versus buying separately.",
    image: "galaxy",
    code: "COSMIC20",
    badge: "Limited",
    featured: true,
  },
  {
    slug: "first-order",
    name: "First Orbit Discount",
    tagline: "Welcome to the House.",
    description:
      "New customers get 15% off their first online order. It's how we say 'welcome to the neighbourhood' in glaze.",
    image: "matcha",
    code: "WELCOME15",
    badge: "New Members",
  },
];

export const STORES: MockStore[] = [
  {
    id: "makati",
    name: "Donut House — Makati",
    area: "Makati CBD",
    address: "Ayala Avenue corner Gil Puyat, Avida Towers",
    city: "Makati City",
    hours: "Mon–Sun · 7:00 – 22:00",
    phone: "+63 2 8123 4567",
    pickup: true,
    delivery: true,
    distanceKm: 1.2,
    lat: 14.5601,
    lng: 121.0207,
    isOpenNow: true,
  },
  {
    id: "bgc",
    name: "Donut House — Bonifacio Global City",
    area: "BGC",
    address: "High Street, Upper Ground, Track 30",
    city: "Taguig",
    hours: "Mon–Sun · 7:00 – 23:00",
    phone: "+63 2 8877 2233",
    pickup: true,
    delivery: true,
    distanceKm: 4.8,
    lat: 14.5507,
    lng: 121.0445,
    isOpenNow: true,
  },
  {
    id: "qcity",
    name: "Donut House — Quezon City",
    area: "Quezon City",
    address: "North Avenue, Vertis North, Ground Floor",
    city: "Quezon City",
    hours: "Mon–Sun · 8:00 – 21:00",
    phone: "+63 2 8133 9911",
    pickup: true,
    delivery: true,
    distanceKm: 9.3,
    lat: 14.6387,
    lng: 121.0271,
    isOpenNow: false,
  },
  {
    id: "pasay",
    name: "Donut House — Pasay",
    area: "Pasay",
    address: "Seaside Boulevard, Mall of Asia, Third Floor",
    city: "Pasay",
    hours: "Mon–Sun · 9:00 – 22:00",
    phone: "+63 2 8133 1202",
    pickup: true,
    delivery: false,
    distanceKm: 3.1,
    lat: 14.5501,
    lng: 120.9822,
    isOpenNow: true,
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    quote:
      "I've ordered the Cosmic Collection for three birthdays in a row. The Galaxy Glaze is the most beautiful thing on any dessert table I've seen.",
    author: "Maya Tan",
    role: "Verified · 12 orders",
    rating: 5,
    initials: "MT",
    tint: "berry",
  },
  {
    id: "t2",
    quote:
      "The build-a-box flow is dangerously good. My team now does 'donut reviews' every Friday and it's 90% the reason people show up to standups.",
    author: "Diego Ramirez",
    role: "Verified · 8 orders",
    rating: 5,
    initials: "DR",
    tint: "gold",
  },
  {
    id: "t3",
    quote:
      "As someone who bakes for a living, I'm picky. The Matcha Moon vegan ring is genuinely better than most non-vegan donuts I've been served.",
    author: "Sofia A.",
    role: "Verified · 19 orders",
    rating: 5,
    initials: "SA",
    tint: "lavender",
  },
  {
    id: "t4",
    quote:
      "Scheduled delivery showed up exactly when promised, hot, and the box made the whole office stop working. 10/10 desk gift.",
    author: "Jun Park",
    role: "Verified · 6 orders",
    rating: 4,
    initials: "JP",
    tint: "mint",
  },
];

export const SOCIAL_POSTS: SocialPost[] = [
  {
    id: "s1",
    handle: "@donuthouse.ph",
    caption: "The Galaxy Glaze, in its natural habitat.",
    likes: "24.8k",
    image: "galaxy",
  },
  {
    id: "s2",
    handle: "@donuthouse.ph",
    caption: "Birthday Supernova launching all week.",
    likes: "18.2k",
    image: "birthday",
  },
  {
    id: "s3",
    handle: "@donuthouse.ph",
    caption: "Matcha Moon and a quiet afternoon.",
    likes: "12.9k",
    image: "matcha",
  },
  {
    id: "s4",
    handle: "@donuthouse.ph",
    caption: "Crème Brûlée Halo — crack it before the camera.",
    likes: "31.4k",
    image: "creme",
  },
  {
    id: "s5",
    handle: "@donuthouse.ph",
    caption: "Cookies & Cream Reactor, fully assembled.",
    likes: "15.7k",
    image: "cookies",
  },
  {
    id: "s6",
    handle: "@donuthouse.ph",
    caption: "Pistachio Matrix wearing its sea salt garnish.",
    likes: "9.6k",
    image: "pistachio",
  },
];

export const FAQS: { question: string; answer: string; category: string }[] = [
  {
    category: "Orders",
    question: "How do I place an order?",
    answer:
      "Add donuts to your bag (or build a custom box), head to checkout, choose a delivery or pickup window, and pay. In this demo, payment is simulated — no real card is ever charged.",
  },
  {
    category: "Orders",
    question: "Can I change my order after placing it?",
    answer:
      "Yes — within 15 minutes of placing the order, head to Account → Orders and select 'Edit'. After 15 minutes the ovens get involved and the order becomes fixed, just like real life.",
  },
  {
    category: "Delivery",
    question: "How fast is same-day delivery?",
    answer:
      "Standard delivery arrives in under 90 minutes inside our delivery zone. Priority got it in under 45. Orders placed after 9pm switch to the Midnight Menu windows.",
  },
  {
    category: "Delivery",
    question: "Do you deliver to my area?",
    answer:
      "Enter your address at checkout and we'll confirm instantly. We currently cover Metro Manila within a 12km radius of any Donut House store.",
  },
  {
    category: "Products",
    question: "Are the donuts actually baked fresh?",
    answer:
      "Every brioche ring is proofed overnight and fried in the same small batches through the day. Any donut that misses its 4-hour freshness window is donated, not sold.",
  },
  {
    category: "Products",
    question: "What does 'Sold Fresh Today' mean?",
    answer:
      "Each donut carries a timestamp for when it left the glaze table. The site shows your batch's freshness window on every product page so you always know how young your donut is.",
  },
  {
    category: "Rewards",
    question: "How do Donut Points work?",
    answer:
      "Every peso you spend earns a point. Points unlock levels — Glazed, Sprinkle, Deluxe and Cosmic — each with perks, coupons and the occasional free dozen.",
  },
  {
    category: "Rewards",
    question: "Can I stack promo codes?",
    answer:
      "One code per order, but your Donut Points level perks can stack on top of it. We keep the maths honest and the checkout clear.",
  },
  {
    category: "Payments",
    question: "Is this a real payment system?",
    answer:
      "No. This is a frontend portfolio demo. The checkout simulates a full payment flow — processing, authorising and confirmation — but no payment is processed and no data leaves your browser.",
  },
  {
    category: "Payments",
    question: "Which demo card can I use?",
    answer:
      "Use 4242 4242 4242 4242 with any future expiry date and any 3-digit CVC. Any card number that fails Luhn validation is rejected with realistic feedback.",
  },
];