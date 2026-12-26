export interface VariantOption {
  id: string;
  label: string;
  priceAdjustment: number;
  stock: number;
  available: boolean;
  lowStock?: boolean;
}

export interface VariantGroup {
  id: "size" | "glaze" | "filling" | "toppings";
  label: string;
  required: boolean;
  options: VariantOption[];
}

export type SelectedVariants = {
  size?: string;
  glaze?: string;
  filling?: string;
  toppings?: string;
};

export type DietaryTag = "Vegan" | "Vegetarian" | "Gluten Free" | "Nut Free" | "Halal" | "Low Sugar";

export interface Nutrition {
  calories: number;
  fat: number;
  carbs: number;
  protein: number;
  sugar: number;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verified: boolean;
  photos: number;
  helpful: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  shortDescription: string;
  price: number;
  originalPrice?: number;
  category: string;
  flavors: string[];
  images: string[];
  rating: number;
  reviewCount: number;
  ingredients: string[];
  allergens: string[];
  nutrition: Nutrition;
  tags: DietaryTag[];
  stock: number;
  featured: boolean;
  popular: boolean;
  new: boolean;
vegan: boolean;
    seasonal: boolean;
    badge?: string;
    variants: VariantGroup[];
    reviewSnippets: string[];
    orders: number;
}

export interface Category {
  slug: string;
  name: string;
  emoji: string;
  description: string;
  image: string;
  count?: number;
}

export interface Collection {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
  productSlugs: string[];
  accent?: string;
}

export interface DealsGroup {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
  code: string;
  badge?: string;
  endsOn?: string;
  featured?: boolean;
}

export interface MockStore {
  id: string;
  name: string;
  area: string;
  address: string;
  city: string;
  hours: string;
  phone: string;
  pickup: boolean;
  delivery: boolean;
  distanceKm: number;
  lat: number;
  lng: number;
  isOpenNow: boolean;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  rating: number;
  initials: string;
  tint: string;
}

export interface SocialPost {
  id: string;
  handle: string;
  caption: string;
  likes: string;
  image: string;
}

export interface FaqItem {
  question: string;
  answer: string;
  category: string;
}

export interface PromoCode {
  code: string;
  type: "percent" | "fixed";
  value: number;
  minSubtotal: number;
  description: string;
  expiresOn?: string;
  usageLabel: string;
}

export interface CartOptions extends SelectedVariants {
  giftNote?: string;
  boxId?: string;
  boxSize?: number;
}

export interface CartItem {
  lineId: string;
  productId: string;
  qty: number;
  options?: CartOptions;
  isBox?: boolean;
  unitPrice: number;
  name: string;
  image: string;
  savedForLater?: boolean;
}

export interface Address {
  id: string;
  label: string;
  firstName: string;
  lastName: string;
  line1: string;
  line2?: string;
  city: string;
  province: string;
  postal: string;
  country: string;
  phone: string;
  isDefault?: boolean;
}

export type DeliveryMethod = "standard" | "priority" | "scheduled" | "pickup";

export interface DeliveryDetails {
  method: DeliveryMethod;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  province: string;
  postal: string;
  country: string;
  storeId?: string;
  scheduledAt?: string;
  eta: string;
  estimateLabel: string;
  fee: number;
}

export interface BillingDetails {
  method: "card" | "ewallet" | "paypal" | "applepay" | "googlepay" | "cod";
  cardholder?: string;
  cardNumber?: string;
  expiry?: string;
  cvc?: string;
  saveCard?: boolean;
  billingSameAsDelivery: boolean;
}

export interface OrderItem {
  name: string;
  image: string;
  qty: number;
  unitPrice: number;
  options?: CartOptions;
  variants?: SelectedVariants;
  isBox?: boolean;
}

export type OrderStatus =
  | "confirmed"
  | "preparing"
  | "glazed"
  | "packed"
  | "out-for-delivery"
  | "delivered";

export interface Order {
  id: string;
  placedAt: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  tax: number;
  total: number;
  promoCode?: string;
  status: OrderStatus;
  tracking: OrderStatus[];
  delivery: DeliveryDetails;
  payment: BillingDetails;
  pointsEarned: number;
}

export interface SavedCard {
  id: string;
  last4: string;
  brand: string;
  exp: string;
  name: string;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  joinedAt: string;
  points: number;
  level: "Glazed" | "Sprinkle" | "Deluxe" | "Cosmic";
  avatarTint: string;
}

export interface RewardLevel {
  name: "Glazed" | "Sprinkle" | "Deluxe" | "Cosmic";
  minPoints: number;
  perks: string[];
  color: string;
}

export interface RecentlyViewedEntry {
  slug: string;
  viewedAt: number;
}