"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Heart, ShoppingCart, Star, Truck, Wrench, Shield, MessageCircle,
  ChevronLeft, ChevronRight, Minus, Plus, Check
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { formatPrice, discountPercent, cn } from "@/lib/utils";
import ProductCard from "@/components/shop/ProductCard";
import type { Product } from "@/types";
import toast from "react-hot-toast";

const COLOURS = [
  { name: "Black", hex: "#1C1209" },
  { name: "Brown", hex: "#8B4513" },
  { name: "Grey", hex: "#9CA3AF" },
  { name: "Cream", hex: "#F5F0E8" },
];

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  const { addItem, toggleCart } = useCart();
  const { isInWishlist, toggleItem } = useWishlist();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedColour, setSelectedColour] = useState(COLOURS[0].name);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      const db = supabase();
      const { data } = await db
        .from("products")
        .select("*")
        .eq("slug", slug)
        .single();

      if (data) {
        setProduct(data as Product);
        // Fetch related products from same category
        const { data: rel } = await db
          .from("products")
          .select("*")
          .eq("category", data.category)
          .neq("slug", slug)
          .limit(4);
        if (rel) setRelated(rel as Product[]);
      }
      setLoading(false);
    }
    fetchProduct();
  }, [slug]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem({ product, quantity, selected_colour: selectedColour });
    setAdded(true);
    toast.success("Added to cart!");
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) {
    return (
      <div className="container-site py-12 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="aspect-square bg-brand-beige rounded-2xl" />
          <div className="space-y-4">
            <div className="h-8 bg-brand-beige rounded w-3/4" />
            <div className="h-6 bg-brand-beige rounded w-1/3" />
            <div className="h-4 bg-brand-beige rounded w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-site py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-brand-dark mb-4">Product Not Found</h1>
        <Link href="/shop" className="btn-primary">Back to Shop</Link>
      </div>
    );
  }

  const inWishlist = isInWishlist(product.id);
  const hasDiscount = product.original_price && product.original_price > product.price;

  return (
    <div className="bg-brand-white min-h-screen">
      {/* Breadcrumb */}
      <div className="border-b border-brand-beige">
        <div className="container-site py-4">
          <nav className="flex items-center gap-2 text-sm text-brand-muted">
            <Link href="/" className="hover:text-brand-wood transition-colors">Home</Link>
            <span>/</span>
            <Link href="/shop" className="hover:text-brand-wood transition-colors">Shop</Link>
            <span>/</span>
            <Link href={`/shop?category=${product.category}`} className="hover:text-brand-wood capitalize transition-colors">
              {product.category.replace("-", " ")}
            </Link>
            <span>/</span>
            <span className="text-brand-dark truncate max-w-[200px]">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="container-site py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* ── Image Gallery ──────────────────────────────────────── */}
          <div>
            {/* Main image */}
            <div className="relative aspect-square bg-brand-light rounded-2xl overflow-hidden mb-4">
              <Image
                src={product.images[imageIndex] ?? "https://placehold.co/600x600/F2EDE6/8C7B6B?text=No+Image"}
                alt={product.name}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                priority
              />
              {/* Nav arrows */}
              {product.images.length > 1 && (
                <>
                  <button
                    onClick={() => setImageIndex((i) => (i - 1 + product.images.length) % product.images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center shadow hover:bg-white transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setImageIndex((i) => (i + 1) % product.images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center shadow hover:bg-white transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.is_new && <span className="badge-new">New</span>}
                {hasDiscount && (
                  <span className="badge-sale">
                    -{discountPercent(product.price, product.original_price!)}%
                  </span>
                )}
              </div>
            </div>

            {/* Thumbnail strip */}
            {product.images.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={`thumb-${product.id}-${i}`}
                    onClick={() => setImageIndex(i)}
                    className={cn(
                      "w-16 h-16 rounded-lg overflow-hidden border-2 transition-all",
                      i === imageIndex ? "border-brand-wood" : "border-transparent"
                    )}
                  >
                    <Image src={img} alt={`View ${i + 1}`} width={64} height={64} className="object-cover w-full h-full" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Product Info ────────────────────────────────────────── */}
          <div>
            {/* Category */}
            <p className="text-xs text-brand-muted uppercase tracking-widest mb-3 capitalize">
              {product.category.replace("-", " ")}
            </p>

            {/* Name */}
            <h1 className="font-display text-3xl md:text-4xl font-bold text-brand-dark mb-4 leading-tight">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-5">
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={`pd-star-${s}`}
                    className={cn(
                      "w-4 h-4",
                      s <= Math.round(product.rating)
                        ? "text-brand-gold fill-brand-gold"
                        : "text-brand-beige"
                    )}
                  />
                ))}
              </div>
              <span className="text-sm text-brand-muted">
                {product.rating} ({product.review_count} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-3 mb-6">
              <span className="font-display text-3xl font-bold text-brand-dark">
                {formatPrice(product.price)}
              </span>
              {hasDiscount && (
                <span className="text-lg text-brand-muted line-through">
                  {formatPrice(product.original_price!)}
                </span>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="text-brand-dark/75 text-sm leading-relaxed mb-6">
                {product.description}
              </p>
            )}

            {/* Colour swatches */}
            <div className="mb-6">
              <p className="label mb-2">Colour / Finish: <span className="normal-case font-normal text-brand-dark">{selectedColour}</span></p>
              <div className="flex gap-2">
                {COLOURS.map((c) => (
                  <button
                    key={c.name}
                    title={c.name}
                    onClick={() => setSelectedColour(c.name)}
                    className={cn(
                      "w-8 h-8 rounded-full border-2 transition-all",
                      selectedColour === c.name ? "border-brand-wood scale-110" : "border-brand-beige"
                    )}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-6">
              <p className="label mb-2">Quantity</p>
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-brand-beige rounded-lg">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center text-brand-muted hover:text-brand-dark transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-medium text-brand-dark">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-10 h-10 flex items-center justify-center text-brand-muted hover:text-brand-dark transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-sm text-brand-muted">
                  Subtotal: <strong className="text-brand-dark">{formatPrice(product.price * quantity)}</strong>
                </span>
              </div>
            </div>

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <button
                onClick={handleAddToCart}
                disabled={!product.in_stock}
                className={cn("btn-primary flex-1", added && "bg-green-600 hover:bg-green-700")}
              >
                {added ? (
                  <><Check className="w-4 h-4" /> Added!</>
                ) : (
                  <><ShoppingCart className="w-4 h-4" /> Add to Cart</>
                )}
              </button>
              <button
                onClick={() => toggleItem(product)}
                className={cn(
                  "btn-outline px-4",
                  inWishlist && "bg-red-50 border-red-300 text-red-500"
                )}
              >
                <Heart className={cn("w-4 h-4", inWishlist && "fill-current")} />
              </button>
            </div>

            {/* WhatsApp enquiry */}
            <a
              href={`https://wa.me/254700000000?text=Hello%2C%20I%27d%20like%20to%20enquire%20about%20this%20product%3A%20${encodeURIComponent(product.name)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 border border-green-300 text-green-600 rounded-lg hover:bg-green-50 transition-colors text-sm font-medium mb-8"
            >
              <MessageCircle className="w-4 h-4" />
              Ask about this product on WhatsApp
            </a>

            {/* Delivery & specs info */}
            <div className="bg-brand-light rounded-xl p-5 space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Truck className="w-4 h-4 text-brand-wood mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-brand-dark">Delivery</p>
                  <p className="text-brand-muted">Nairobi: 2–3 days · Upcountry: 5–7 days</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Wrench className="w-4 h-4 text-brand-wood mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-brand-dark">Assembly</p>
                  <p className="text-brand-muted">Professional assembly available at checkout (+KSh 500)</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Shield className="w-4 h-4 text-brand-wood mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-brand-dark">Warranty</p>
                  <p className="text-brand-muted">12-month warranty on all products</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <div>
            <h2 className="font-display text-3xl font-bold text-brand-dark mb-8">
              You Might Also Like
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
