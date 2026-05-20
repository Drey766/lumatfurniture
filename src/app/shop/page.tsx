"use client";

// Shop page MUST split into:
// - ShopPage (default export): just wraps in <Suspense> — no useSearchParams here
// - ShopContent: the real UI that calls useSearchParams()
// Without this, the production build fails:
//   "useSearchParams() should be wrapped in a suspense boundary"

import { Suspense, useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { SlidersHorizontal, Search, X, ChevronDown } from "lucide-react";
import { supabase } from "@/lib/supabase";
import ProductCard from "@/components/shop/ProductCard";
import { PRODUCT_CATEGORIES, cn } from "@/lib/utils";
import type { Product, ProductCategory } from "@/types";

// ── Loading skeleton for the shop grid ────────────────────────────────
function ShopSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(9)].map((_, i) => (
        <div key={`shop-skeleton-${i}`} className="card animate-pulse">
          <div className="aspect-square bg-brand-beige" />
          <div className="p-4 space-y-2">
            <div className="h-3 bg-brand-beige rounded w-1/3" />
            <div className="h-4 bg-brand-beige rounded w-3/4" />
            <div className="h-4 bg-brand-beige rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
];

// ── ShopContent — the real shop UI, uses useSearchParams ──────────────
function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Read filters from URL search params
  const category = searchParams.get("category") as ProductCategory | null;
  const search = searchParams.get("search") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const minPrice = Number(searchParams.get("min_price") ?? 0);
  const maxPrice = Number(searchParams.get("max_price") ?? 500000);

  const setParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.push(`/shop?${params.toString()}`);
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const db = supabase();
    let query = db.from("products").select("*", { count: "exact" });

    if (category) query = query.eq("category", category);
    if (search) query = query.ilike("name", `%${search}%`);
    if (minPrice > 0) query = query.gte("price", minPrice);
    if (maxPrice < 500000) query = query.lte("price", maxPrice);

    switch (sort) {
      case "price_asc": query = query.order("price", { ascending: true }); break;
      case "price_desc": query = query.order("price", { ascending: false }); break;
      case "rating": query = query.order("rating", { ascending: false }); break;
      default: query = query.order("created_at", { ascending: false });
    }

    query = query.limit(48);

    const { data, count } = await query;
    if (data) setProducts(data as Product[]);
    if (count !== null) setTotal(count);
    setLoading(false);
  }, [category, search, sort, minPrice, maxPrice]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  return (
    <div className="min-h-screen bg-brand-white">
      {/* Page header */}
      <div className="bg-brand-light border-b border-brand-beige">
        <div className="container-site py-10">
          <h1 className="font-display text-4xl font-bold text-brand-dark mb-2">
            {category
              ? PRODUCT_CATEGORIES.find((c) => c.slug === category)?.label ?? "Shop"
              : "All Furniture"}
          </h1>
          <p className="text-brand-muted">{total} products found</p>
        </div>
      </div>

      <div className="container-site py-8">
        {/* ── Search + Sort bar ──────────────────────────────────── */}
        <div className="flex flex-wrap gap-3 mb-8">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted" />
            <input
              type="text"
              defaultValue={search}
              placeholder="Search furniture…"
              className="input pl-9"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setParam("search", (e.target as HTMLInputElement).value || null);
                }
              }}
            />
          </div>

          {/* Sort */}
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setParam("sort", e.target.value)}
              className="input appearance-none pr-8 min-w-[180px]"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted pointer-events-none" />
          </div>

          {/* Filter toggle — mobile */}
          <button
            onClick={() => setSidebarOpen((v) => !v)}
            className="btn-outline py-3 px-4 text-sm flex items-center gap-2 lg:hidden"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>

        <div className="flex gap-8">
          {/* ── Sidebar filters ──────────────────────────────────── */}
          <aside
            className={cn(
              "w-64 shrink-0 space-y-6",
              "hidden lg:block",
              sidebarOpen && "!block fixed inset-0 z-40 bg-white p-6 overflow-y-auto lg:static lg:z-auto lg:bg-transparent lg:p-0"
            )}
          >
            {sidebarOpen && (
              <button
                className="lg:hidden flex items-center gap-2 text-brand-muted mb-6"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="w-4 h-4" />
                Close Filters
              </button>
            )}

            {/* Category filter */}
            <div>
              <h3 className="font-semibold text-brand-dark text-sm mb-3">Category</h3>
              <ul className="space-y-1">
                <li>
                  <button
                    onClick={() => setParam("category", null)}
                    className={cn(
                      "w-full text-left text-sm px-3 py-2 rounded-lg transition-colors",
                      !category
                        ? "bg-brand-wood text-white"
                        : "text-brand-dark hover:bg-brand-light"
                    )}
                  >
                    All Categories
                  </button>
                </li>
                {PRODUCT_CATEGORIES.map((cat) => (
                  <li key={cat.slug}>
                    <button
                      onClick={() => setParam("category", cat.slug)}
                      className={cn(
                        "w-full text-left text-sm px-3 py-2 rounded-lg transition-colors",
                        category === cat.slug
                          ? "bg-brand-wood text-white"
                          : "text-brand-dark hover:bg-brand-light"
                      )}
                    >
                      {cat.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Price range filter */}
            <div>
              <h3 className="font-semibold text-brand-dark text-sm mb-3">Price Range</h3>
              <div className="space-y-2">
                {[
                  { label: "Under KSh 10,000", min: 0, max: 10000 },
                  { label: "KSh 10,000 – 30,000", min: 10000, max: 30000 },
                  { label: "KSh 30,000 – 80,000", min: 30000, max: 80000 },
                  { label: "Over KSh 80,000", min: 80000, max: 500000 },
                ].map(({ label, min, max }) => (
                  <button
                    key={label}
                    onClick={() => {
                      const params = new URLSearchParams(searchParams.toString());
                      params.set("min_price", String(min));
                      params.set("max_price", String(max));
                      router.push(`/shop?${params.toString()}`);
                    }}
                    className={cn(
                      "w-full text-left text-sm px-3 py-2 rounded-lg transition-colors",
                      minPrice === min && maxPrice === max
                        ? "bg-brand-wood text-white"
                        : "text-brand-dark hover:bg-brand-light"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Clear filters */}
            {(category || search || minPrice > 0 || maxPrice < 500000) && (
              <button
                onClick={() => router.push("/shop")}
                className="btn-ghost text-sm text-red-500 hover:bg-red-50 w-full"
              >
                Clear All Filters
              </button>
            )}
          </aside>

          {/* ── Product grid ─────────────────────────────────────── */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <ShopSkeleton />
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <p className="font-display text-2xl font-semibold text-brand-dark mb-2">
                  No products found
                </p>
                <p className="text-brand-muted">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Default export — wraps ShopContent in Suspense ────────────────────
// This is REQUIRED. Without it, the build fails with:
// "useSearchParams() should be wrapped in a suspense boundary"
export default function ShopPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-brand-white container-site py-8">
        <ShopSkeleton />
      </div>
    }>
      <ShopContent />
    </Suspense>
  );
}
