import type { Address, SavedCard, Order, UserProfile, RewardLevel } from "@/types";
import { sleep, generateId } from "@/lib/format";
import { getLocalStorage, setLocalStorage } from "@/lib/storage";
import { seedDemoAccount, getDemoStatus } from "@/lib/seed";

const ACCOUNT_KEY = "dh:account";
const AUTH_KEY = "dh:auth";

export interface AuthState {
  email: string;
  name: string;
  token: string;
}

export interface AccountData {
  profile: UserProfile;
  addresses: Address[];
  cards: SavedCard[];
  orders: Order[];
  rewards: RewardLevel[];
  points: number;
  level: "Glazed" | "Sprinkle" | "Deluxe" | "Cosmic";
  isDemo: boolean;
}

function getEmptyAccount(): AccountData {
  return {
    profile: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      joinedAt: new Date().toISOString(),
      points: 0,
      level: "Glazed",
      avatarTint: "berry",
    },
    addresses: [],
    cards: [],
    orders: [],
    rewards: [],
    points: 0,
    level: "Glazed",
    isDemo: false,
  };
}

export async function getAccount(): Promise<AccountData> {
  await sleep(80);
  seedDemoAccount();
  return getLocalStorage(ACCOUNT_KEY, getEmptyAccount());
}

export async function saveAccount(data: Partial<AccountData>): Promise<AccountData> {
  await sleep(50);
  const current = getLocalStorage(ACCOUNT_KEY, getEmptyAccount());
  const updated = { ...current, ...data };
  setLocalStorage(ACCOUNT_KEY, updated);
  return updated;
}

export async function updateProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
  await sleep(60);
  const account = await getAccount();
  const updated = { ...account.profile, ...profile };
  await saveAccount({ profile: updated });
  return updated;
}

export async function addAddress(address: Omit<Address, "id">): Promise<Address> {
  await sleep(60);
  const account = await getAccount();
  const newAddress: Address = { ...address, id: generateId("addr") };
  const addresses = account.addresses.length === 0 ? [{ ...newAddress, isDefault: true }] : [...account.addresses, newAddress];
  await saveAccount({ addresses });
  return newAddress;
}

export async function updateAddress(id: string, updates: Partial<Address>): Promise<Address | null> {
  await sleep(60);
  const account = await getAccount();
  const idx = account.addresses.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  const updated = { ...account.addresses[idx], ...updates };
  const addresses = [...account.addresses];
  addresses[idx] = updated;
  await saveAccount({ addresses });
  return updated;
}

export async function removeAddress(id: string): Promise<boolean> {
  await sleep(50);
  const account = await getAccount();
  const addresses = account.addresses.filter((a) => a.id !== id);
  if (addresses.length === account.addresses.length) return false;
  const defaultRemoved = account.addresses.find((a) => a.id === id)?.isDefault;
  if (defaultRemoved && addresses.length > 0) {
    addresses[0] = { ...addresses[0], isDefault: true };
  }
  await saveAccount({ addresses });
  return true;
}

export async function setDefaultAddress(id: string): Promise<void> {
  await sleep(40);
  const account = await getAccount();
  const addresses = account.addresses.map((a) => ({ ...a, isDefault: a.id === id }));
  await saveAccount({ addresses });
}

export async function addCard(card: Omit<SavedCard, "id">): Promise<SavedCard> {
  await sleep(60);
  const account = await getAccount();
  const newCard: SavedCard = { ...card, id: generateId("card") };
  const cards = [...account.cards, newCard];
  await saveAccount({ cards });
  return newCard;
}

export async function removeCard(id: string): Promise<boolean> {
  await sleep(50);
  const account = await getAccount();
  const cards = account.cards.filter((c) => c.id !== id);
  if (cards.length === account.cards.length) return false;
  await saveAccount({ cards });
  return true;
}

export async function addOrder(order: Order): Promise<void> {
  await sleep(50);
  const account = await getAccount();
  const orders = [order, ...account.orders];
  const points = account.points + order.pointsEarned;
  let level: AccountData["level"] = "Glazed";
  if (points >= 5000) level = "Cosmic";
  else if (points >= 2000) level = "Deluxe";
  else if (points >= 500) level = "Sprinkle";
  await saveAccount({ orders, points, level });
}

export async function getOrders(): Promise<Order[]> {
  await sleep(60);
  const account = await getAccount();
  return account.orders;
}

export async function getOrder(id: string): Promise<Order | null> {
  await sleep(50);
  const account = await getAccount();
  return account.orders.find((o) => o.id === id) ?? null;
}

export async function simulateLogin(email: string, password: string): Promise<{ success: boolean; error?: string; account?: AccountData }> {
  await sleep(800);
  if (!email.includes("@")) return { success: false, error: "Please enter a valid email." };
  if (password.length < 4) return { success: false, error: "Password too short." };

  const demo = getDemoStatus();
  const isDemoUser = email === "demo@donuthouse.ph" && password === "demo123";

  const account = await getAccount();
  const token = isDemoUser ? "demo-token" : `token_${generateId("auth")}`;

  const authState: AuthState = {
    email: isDemoUser ? "demo@donuthouse.ph" : email,
    name: isDemoUser ? "Demo Customer" : email.split("@")[0],
    token,
  };

  setLocalStorage(AUTH_KEY, authState);

  return { success: true, account };
}

export async function simulateRegister(data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}): Promise<{ success: boolean; error?: string }> {
  await sleep(1000);
  if (!data.email.includes("@")) return { success: false, error: "Invalid email." };
  if (data.password.length < 6) return { success: false, error: "Password must be at least 6 characters." };
  if (data.password !== data.password) return { success: false, error: "Passwords do not match." };

  seedDemoAccount();
  return { success: true };
}

export async function logout(): Promise<void> {
  await sleep(100);
  const auth = getLocalStorage<AuthState | null>(AUTH_KEY, null);
  if (auth?.token === "demo-token") {
    return;
  }
  localStorage.removeItem(AUTH_KEY);
}

export async function getAuth(): Promise<AuthState | null> {
  await sleep(30);
  return getLocalStorage(AUTH_KEY, null);
}

export async function isLoggedIn(): Promise<boolean> {
  const auth = await getAuth();
  return !!auth?.token;
}

export function getRewardProgress(points: number): { current: RewardLevel; next: RewardLevel | null; progress: number } {
  const levels: RewardLevel[] = [
    { name: "Glazed", minPoints: 0, perks: [], color: "cream" },
    { name: "Sprinkle", minPoints: 500, perks: [], color: "gold" },
    { name: "Deluxe", minPoints: 2000, perks: [], color: "berry" },
    { name: "Cosmic", minPoints: 5000, perks: [], color: "lavender" },
  ];

  let current = levels[0];
  let next: RewardLevel | null = null;

  for (let i = levels.length - 1; i >= 0; i--) {
    if (points >= levels[i].minPoints) {
      current = levels[i];
      next = levels[i + 1] ?? null;
      break;
    }
  }

  const progress = next ? ((points - current.minPoints) / (next.minPoints - current.minPoints)) * 100 : 100;

  return { current, next, progress: Math.min(100, Math.max(0, progress)) };
}

export async function clearAllData(): Promise<void> {
  localStorage.removeItem(ACCOUNT_KEY);
  localStorage.removeItem(AUTH_KEY);
  localStorage.removeItem("dh:cart");
  localStorage.removeItem("dh:wishlist");
  localStorage.removeItem("dh:recentlyViewed");
  localStorage.removeItem("dh:searchHistory");
  localStorage.removeItem("dh:theme");
  localStorage.removeItem("dh:boxBuilder");
}