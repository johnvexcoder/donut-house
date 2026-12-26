import type { Address, SavedCard, Order, UserProfile, RewardLevel } from "@/types";
import { setLocalStorage } from "./storage";

export function seedDemoAccount(): void {
  const key = "dh:account";
  const existing = localStorage.getItem(key);
  if (existing) return;

  const demoProfile: UserProfile = {
    firstName: "Demo",
    lastName: "Customer",
    email: "demo@donuthouse.ph",
    phone: "+63 917 123 4567",
    joinedAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    points: 1240,
    level: "Sprinkle",
    avatarTint: "berry",
  };

  const addresses: Address[] = [
    {
      id: "addr_1",
      label: "Home",
      firstName: "Demo",
      lastName: "Customer",
      line1: "123 Ayala Avenue",
      line2: "Unit 12B, Avida Towers",
      city: "Makati City",
      province: "NCR",
      postal: "1226",
      country: "Philippines",
      phone: "+63 917 123 4567",
      isDefault: true,
    },
    {
      id: "addr_2",
      label: "Office",
      firstName: "Demo",
      lastName: "Customer",
      line1: "30th Street",
      line2: "Track 30, High Street",
      city: "Taguig",
      province: "NCR",
      postal: "1634",
      country: "Philippines",
      phone: "+63 917 123 4567",
      isDefault: false,
    },
  ];

  const cards: SavedCard[] = [
    { id: "card_1", last4: "4242", brand: "Visa", exp: "12/28", name: "Demo Customer" },
    { id: "card_2", last4: "5555", brand: "Mastercard", exp: "06/29", name: "Demo Customer" },
  ];

  const orders: Order[] = [
    {
      id: "DH-241215-ABC12",
      placedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      items: [
        { name: "Galaxy Glaze", image: "galaxy", qty: 2, unitPrice: 85, isBox: false },
        { name: "Salted Caramel Eclipse", image: "caramel", qty: 1, unitPrice: 92, isBox: false },
        { name: "Classic Dozen Box", image: "birthday", qty: 1, unitPrice: 380, isBox: true },
      ],
      subtotal: 642,
      deliveryFee: 50,
      discount: 96,
      tax: 60,
      total: 656,
      promoCode: "DONUT10",
      status: "delivered",
      tracking: ["confirmed", "preparing", "glazed", "packed", "out-for-delivery", "delivered"],
      delivery: {
        method: "standard",
        firstName: "Demo",
        lastName: "Customer",
        email: "demo@donuthouse.ph",
        phone: "+63 917 123 4567",
        line1: "123 Ayala Avenue",
        line2: "Unit 12B, Avida Towers",
        city: "Makati City",
        province: "NCR",
        postal: "1226",
        country: "Philippines",
        eta: "Dec 15, 2024 · 14:30",
        estimateLabel: "Standard Delivery",
        fee: 50,
      },
      payment: {
        method: "card",
        cardholder: "Demo Customer",
        cardNumber: "•••• •••• •••• 4242",
        expiry: "12/28",
        billingSameAsDelivery: true,
      },
      pointsEarned: 64,
    },
    {
      id: "DH-241210-XYZ78",
      placedAt: new Date(Date.now() - 7 * 86400000).toISOString(),
      items: [
        { name: "Matcha Moon", image: "matcha", qty: 3, unitPrice: 84, isBox: false },
        { name: "Ube Twilight", image: "ube", qty: 2, unitPrice: 82, isBox: false },
        { name: "Coconut Orbit Ring", image: "coconut", qty: 1, unitPrice: 76, isBox: false },
      ],
      subtotal: 492,
      deliveryFee: 0,
      discount: 74,
      tax: 42,
      total: 460,
      promoCode: "WELCOME15",
      status: "delivered",
      tracking: ["confirmed", "preparing", "glazed", "packed", "out-for-delivery", "delivered"],
      delivery: {
        method: "priority",
        firstName: "Demo",
        lastName: "Customer",
        email: "demo@donuthouse.ph",
        phone: "+63 917 123 4567",
        line1: "30th Street",
        line2: "Track 30, High Street",
        city: "Taguig",
        province: "NCR",
        postal: "1634",
        country: "Philippines",
        eta: "Dec 10, 2024 · 11:15",
        estimateLabel: "Priority Delivery",
        fee: 0,
      },
      payment: {
        method: "ewallet",
        billingSameAsDelivery: true,
      },
      pointsEarned: 49,
    },
    {
      id: "DH-241205-QRS34",
      placedAt: new Date(Date.now() - 12 * 86400000).toISOString(),
      items: [
        { name: "Midnight Cocoa", image: "midnight", qty: 1, unitPrice: 84, isBox: false },
        { name: "Dark Chocolate Void", image: "chocolate", qty: 2, unitPrice: 88, isBox: false },
      ],
      subtotal: 260,
      deliveryFee: 50,
      discount: 0,
      tax: 23,
      total: 333,
      status: "out-for-delivery",
      tracking: ["confirmed", "preparing", "glazed", "packed", "out-for-delivery"],
      delivery: {
        method: "standard",
        firstName: "Demo",
        lastName: "Customer",
        email: "demo@donuthouse.ph",
        phone: "+63 917 123 4567",
        line1: "123 Ayala Avenue",
        line2: "Unit 12B, Avida Towers",
        city: "Makati City",
        province: "NCR",
        postal: "1226",
        country: "Philippines",
        eta: "Today · 16:00",
        estimateLabel: "Standard Delivery",
        fee: 50,
      },
      payment: {
        method: "card",
        cardholder: "Demo Customer",
        cardNumber: "•••• •••• •••• 5555",
        expiry: "06/29",
        billingSameAsDelivery: true,
      },
      pointsEarned: 26,
    },
  ];

  const rewards: RewardLevel[] = [
    {
      name: "Glazed",
      minPoints: 0,
      perks: ["Earn 1 point per ₱1 spent", "Birthday treat", "Early access to drops"],
      color: "cream",
    },
    {
      name: "Sprinkle",
      minPoints: 500,
      perks: ["Glazed perks +", "Free delivery on orders ₱300+", "Double points on weekends", "Exclusive seasonal preview"],
      color: "gold",
    },
    {
      name: "Deluxe",
      minPoints: 2000,
      perks: ["Sprinkle perks +", "Free priority delivery", "Monthly free donut", "Custom box discount", "Dedicated support"],
      color: "berry",
    },
    {
      name: "Cosmic",
      minPoints: 5000,
      perks: ["Deluxe perks +", "Unlimited free delivery", "Anniversary gift box", "Name a donut (yearly)", "VIP store events"],
      color: "lavender",
    },
  ];

  setLocalStorage(key, {
    profile: demoProfile,
    addresses,
    cards,
    orders,
    rewards,
    points: 1240,
    level: "Sprinkle",
    isDemo: true,
  });

  localStorage.setItem("dh:auth", JSON.stringify({ email: "demo@donuthouse.ph", name: "Demo Customer", token: "demo-token" }));
}

export function clearDemoAccount(): void {
  localStorage.removeItem("dh:account");
  localStorage.removeItem("dh:auth");
}

export function getDemoStatus(): { hasAccount: boolean; isDemo: boolean } {
  const account = localStorage.getItem("dh:account");
  const auth = localStorage.getItem("dh:auth");
  return {
    hasAccount: !!account,
    isDemo: auth ? JSON.parse(auth).token === "demo-token" : false,
  };
}