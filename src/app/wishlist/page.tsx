"use client";

import Link from "next/link";
import { Heart, ShoppingCart } from "lucide-react";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import ProductCard from "@/components/shop/ProductCard";
import toast from "react-hot-toast";

export default function WishlistPage() {
  const { items, clearWishlist } = useWishlist();
  const { addItem, toggleCart } = useCart();

  const moveAllToCart = () => {
    items.forEach((item) => addItem({ product: item.product, quantity: 1 }));
    clearWishlist();
    toast.success(`${items.length} items moved to cart!`);
    toggleCart();
  };

  return (
    <div className="min-h-screen bg-brand-white">
      <div className="bg-brand-light border-b border-brand-beige">
        <div className="container-site py-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-4xl font-bold text-brand-dark">My Wishlist</h1>
              <p className="text-brand-muted mt-1">{items.length} saved item{items.length !== 1 ? "s" : ""}</p>
            </div>
            {items.length > 0 && (
              <button onClick={moveAllToCart} className="btn-primary flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" />
                Move All to Cart
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="container-site section-padding">
        {items.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="w-16 h-16 text-brand-beige mx-auto mb-6" />
            <h2 className="font-display text-2xl font-bold text-brand-dark mb-3">
              Your wishlist is empty
            </h2>
            <p className="text-brand-muted mb-8">
              Save items you love by clicking the heart icon on any product
            </p>
            <Link href="/shop" className="btn-primary">Start Browsing</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((item) => (
              <ProductCard key={item.product.id} product={item.product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
