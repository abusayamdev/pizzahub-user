export type UserRole = "customer" | "vendor" | "admin";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  emailVerified?: boolean;
  image?: string | null;
  role: UserRole;
  isBlocked?: boolean;
  businessName?: string | null;
  subscriptionPlan?: "free" | "premium";
  subscriptionExpiresAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface VendorInfo {
  id: string;
  name: string;
  businessName: string | null;
  isPremium: boolean;
}

export interface MenuItem {
  id: string;
  vendorId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  location: string | null;
  imageUrl: string;
  status: string;
  isActive: boolean;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
  vendor?: VendorInfo | null;
}

export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

export interface Order {
  id: string;
  itemId: string;
  vendorId: string;
  customerId: string;
  itemName: string;
  itemImageUrl: string;
  vendorName: string;
  customerName: string;
  customerEmail: string;
  deliveryDate: string;
  deliveryAddress: string;
  message: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  itemId: string;
  customerId: string;
  customerName: string;
  customerImage: string | null;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  vendorId: string;
  vendor: { id: string; name: string; email: string; businessName: string | null } | null;
  plan: string;
  amount: number;
  currency: string;
  stripeSessionId: string;
  stripeSubscriptionId: string | null;
  status: string;
  createdAt: string;
}

export interface Pagination {
  currentPage: number;
  perPage: number;
  totalItems?: number;
  totalOrders?: number;
  totalUsers?: number;
  totalTransactions?: number;
  totalFavorites?: number;
  totalReviews?: number;
  totalPages: number;
}

export const MENU_CATEGORIES = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
] as const;
