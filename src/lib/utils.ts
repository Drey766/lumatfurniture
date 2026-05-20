import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ProductCategory } from "@/types";

// ── Class name merger — combines clsx + tailwind-merge ─────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ── Price formatter — KES with comma separators ────────────────────────
export function formatPrice(amount: number): string {
  return `KSh ${amount.toLocaleString("en-KE")}`;
}

// ── URL-safe slug from product name ───────────────────────────────────
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ── Truncate text to max chars, adding ellipsis ────────────────────────
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "…";
}

// ── Discount percentage calculator ────────────────────────────────────
export function discountPercent(price: number, original: number): number {
  return Math.round(((original - price) / original) * 100);
}

// ── Kenya counties for address/shipping forms ──────────────────────────
export const KENYA_COUNTIES = [
  "Baringo", "Bomet", "Bungoma", "Busia", "Elgeyo-Marakwet", "Embu",
  "Garissa", "Homa Bay", "Isiolo", "Kajiado", "Kakamega", "Kericho",
  "Kiambu", "Kilifi", "Kirinyaga", "Kisii", "Kisumu", "Kitui",
  "Kwale", "Laikipia", "Lamu", "Machakos", "Makueni", "Mandera",
  "Marsabit", "Meru", "Migori", "Mombasa", "Murang'a", "Nairobi",
  "Nakuru", "Nandi", "Narok", "Nyamira", "Nyandarua", "Nyeri",
  "Samburu", "Siaya", "Taita-Taveta", "Tana River", "Tharaka-Nithi",
  "Trans Nzoia", "Turkana", "Uasin Gishu", "Vihiga", "Wajir",
  "West Pokot",
];

// ── Shipping fee by county ─────────────────────────────────────────────
// Nairobi = free delivery; nearby counties discounted; upcountry standard
export function getShippingFee(county: string): number {
  const FREE_COUNTIES = ["Nairobi"];
  const NEARBY_COUNTIES = ["Kiambu", "Machakos", "Kajiado", "Murang'a", "Nakuru"];

  if (FREE_COUNTIES.includes(county)) return 0;
  if (NEARBY_COUNTIES.includes(county)) return 1500;
  return 3000; // Upcountry standard
}

// ── Product category config — labels, icons, descriptions ─────────────
export const PRODUCT_CATEGORIES: {
  slug: ProductCategory;
  label: string;
  description: string;
  image: string;
}[] = [
  {
    slug: "office-chairs",
    label: "Office Chairs",
    description: "Ergonomic & executive seating for every workspace",
    image: "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=600",
  },
  {
    slug: "desks",
    label: "Desks & Workstations",
    description: "Executive desks, reception counters & workstations",
    image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600",
  },
  {
    slug: "sofas",
    label: "Sofas & Couches",
    description: "Comfort seating for homes and reception areas",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600",
  },
  {
    slug: "dining",
    label: "Dining & Kitchen",
    description: "Dining tables, coffee tables, stools & benches",
    image: "https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?w=600",
  },
  {
    slug: "storage",
    label: "Storage & Cabinets",
    description: "Filing cabinets, shelves & office storage solutions",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600",
  },
  {
    slug: "bedroom",
    label: "Bedroom",
    description: "Wardrobes, dressing mirrors & bedroom furniture",
    image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600",
  },
  {
    slug: "gaming",
    label: "Gaming & Leisure",
    description: "Racing seats, gaming desks & leisure furniture",
    image: "https://images.unsplash.com/photo-1616588589676-62b3bd4ff6d2?w=600",
  },
  {
    slug: "accessories",
    label: "Accessories & Decor",
    description: "TV stands, hangers & finishing touches",
    image: "https://images.unsplash.com/photo-1601628828688-632f38a5a7d0?w=600",
  },
];
