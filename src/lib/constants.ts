/**
 * Maharani Mart brand constants.
 * Customer-facing brand: Maharani Mart
 * Legal / billing name: Maa Kali Enterprises
 * Initial market: Gaya District, Bihar, India.
 */

export const BRAND = {
  name: "Maharani Mart",
  legalName: "Maa Kali Enterprises",
  tagline: "Wholesale FMCG & Cosmetics, delivered to your shop",
  market: "Gaya District, Bihar",
  country: "India",
} as const;

export const ROUTES = {
  home: "/",
  categories: "/categories",
  search: "/search",
  cart: "/cart",
  wishlist: "/wishlist",
  orders: "/orders",
  account: "/account",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  notifications: "/notifications",
  requests: "/requests",
  help: "/help",
  admin: "/admin",
  product: (slug: string) => `/product/${slug}`,
  category: (slug: string) => `/categories/${slug}`,
} as const;

/** Carousel defaults — admin can override per banner in Phase 6. */
export const CAROUSEL = {
  defaultAutoplayMs: 5000,
  minAutoplayMs: 2000,
  maxAutoplayMs: 15000,
} as const;
