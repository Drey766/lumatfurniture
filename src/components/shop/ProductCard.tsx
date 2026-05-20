"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { formatPrice, discountPercent, cn } from "@/lib/utils";
import type { Product } from "@/types";
import toast from "react-hot-toast";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const { isInWishlist, toggleItem } = useWishlist();
  const [imgIndex, setImgIndex] = useState(0);
  const [addingToCart, setAddingToCart] = useState(false);

  const inWishlist = isInWishlist(product.id);
  const hasDiscount = product.original_price && product.original_price > product.price;
  const discount = hasDiscount ? discountPercent(product.price, product.original_price!) : 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault(); // Don't navigate to product page
    setAddingToCart(true);
    addItem({ product, quantity: 1 });
    toast.success(`${product.name.slice(0, 30)}… added to cart`);
    setTimeout(() => setAddingToCart(false), 600);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleItem(product);
    toast(inWishlist ? "Removed from wishlist" : "Added to wishlist", {
      icon: inWishlist ? "💔" : "❤️",
    });
  };

  return (
    <Link href={`/shop/${product.slug}`} className="group block">
      <div className="card-hover relative overflow-hidden">
        {/* ── Image area ─────────────────────────────────────────────── */}
        <div
          className="relative aspect-square bg-white overflow-hidden"
          /* Swap to second image on hover if available */
          onMouseEnter={() => product.images[1] && setImgIndex(1)}
          onMouseLeave={() => setImgIndex(0)}
        >
          <Image
            src={
              product.images[imgIndex] ??
              "https://placehold.co/400x400/F2EDE6/8C7B6B?text=No+Image"
            }
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />

          {/* Badges — top left */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {product.is_new && <span className="badge-new">New</span>}
            {hasDiscount && (
              <span className="badge-sale">-{discount}%</span>
            )}
            {product.is_featured && !product.is_new && (
              <span className="badge-featured">Featured</span>
            )}
          </div>

          {/* Wishlist button — top right */}
          <button
            onClick={handleWishlist}
            aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
            className={cn(
              "absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center",
              "transition-all duration-200 shadow-sm",
              inWishlist
                ? "bg-red-500 text-white"
                : "bg-white/90 text-brand-muted hover:bg-red-50 hover:text-red-500"
            )}
          >
            <Heart className={cn("w-4 h-4", inWishlist && "fill-current")} />
          </button>

          {/* Quick-add overlay — appears on hover */}
          <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button
              onClick={handleAddToCart}
              disabled={addingToCart || !product.in_stock}
              className={cn(
                "w-full py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors",
                product.in_stock
                  ? "bg-brand-dark text-white hover:bg-brand-wood"
                  : "bg-brand-beige text-brand-muted cursor-not-allowed"
              )}
            >
              <ShoppingCart className="w-4 h-4" />
              {addingToCart ? "Adding…" : product.in_stock ? "Quick Add" : "Out of Stock"}
            </button>
          </div>
        </div>

        {/* ── Product info ─────────────────────────────────────────── */}
        <div className="p-4">
          {/* Category tag */}
          <p className="text-xs text-brand-muted uppercase tracking-wider mb-1 capitalize">
            {product.category.replace("-", " ")}
          </p>

          {/* Product name */}
          <h3 className="font-medium text-brand-dark text-sm leading-snug line-clamp-2 mb-2 group-hover:text-brand-wood transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mb-3">
            <div className="flex items-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={`star-${product.id}-${star}`}
                  className={cn(
                    "w-3.5 h-3.5",
                    star <= Math.round(product.rating)
                      ? "text-brand-gold fill-brand-gold"
                      : "text-brand-beige"
                  )}
                />
              ))}
            </div>
            <span className="text-xs text-brand-muted">({product.review_count})</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="font-display font-semibold text-brand-dark">
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-brand-muted line-through">
                {formatPrice(product.original_price!)}
              </span>
            )}
          </div>

          {/* In stock / out of stock indicator */}
          {!product.in_stock && (
            <p className="text-xs text-red-500 mt-1">Out of Stock</p>
          )}
        </div>
      </div>
    </Link>
  );
}
