"use client";

import Link from "next/link";
import Image from "next/image";
import { X, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";

export default function CartDrawer() {
  const { state, toggleCart, removeItem, updateQty, subtotal, itemCount } = useCart();

  if (!state.isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-brand-dark/50 backdrop-blur-sm"
        onClick={toggleCart}
      />

      {/* Drawer — slides in from the right */}
      <div className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-brand-beige">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand-wood" />
            <h2 className="font-display text-lg font-semibold text-brand-dark">
              Your Cart
              {itemCount > 0 && (
                <span className="ml-2 text-sm font-normal text-brand-muted">
                  ({itemCount} {itemCount === 1 ? "item" : "items"})
                </span>
              )}
            </h2>
          </div>
          <button
            onClick={toggleCart}
            className="p-2 rounded-lg text-brand-muted hover:text-brand-dark hover:bg-brand-light transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items list */}
        <div className="flex-1 overflow-y-auto py-4 px-5 space-y-4">
          {state.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <ShoppingBag className="w-12 h-12 text-brand-beige mb-4" />
              <p className="font-display text-lg font-semibold text-brand-dark mb-2">
                Your cart is empty
              </p>
              <p className="text-sm text-brand-muted mb-6">
                Browse our collection and add items you love
              </p>
              <button onClick={toggleCart} className="btn-primary">
                Continue Shopping
              </button>
            </div>
          ) : (
            state.items.map((item) => (
              <div
                key={item.product.slug}
                className="flex gap-4 p-3 bg-brand-light rounded-xl"
              >
                {/* Product image */}
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-white flex-shrink-0">
                  <Image
                    src={item.product.images[0] ?? "https://placehold.co/80x80/E0D5C5/8C7B6B?text=No+Image"}
                    alt={item.product.name}
                    width={80}
                    height={80}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-brand-dark line-clamp-2 mb-1">
                    {item.product.name}
                  </h4>
                  <p className="text-xs text-brand-muted mb-2 capitalize">
                    {item.product.category.replace("-", " ")}
                  </p>
                  <p className="text-sm font-semibold text-brand-wood">
                    {formatPrice(item.product.price)}
                  </p>
                </div>

                {/* Qty controls + remove */}
                <div className="flex flex-col items-end justify-between">
                  <button
                    onClick={() => removeItem(item.product.slug)}
                    className="text-brand-muted hover:text-red-500 transition-colors p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-1 bg-white rounded-lg border border-brand-beige">
                    <button
                      onClick={() => updateQty(item.product.slug, item.quantity - 1)}
                      className="w-7 h-7 flex items-center justify-center text-brand-muted hover:text-brand-dark transition-colors"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center text-sm font-medium text-brand-dark">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQty(item.product.slug, item.quantity + 1)}
                      className="w-7 h-7 flex items-center justify-center text-brand-muted hover:text-brand-dark transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer — subtotal + checkout */}
        {state.items.length > 0 && (
          <div className="border-t border-brand-beige p-5 space-y-4 bg-white">
            {/* Subtotal */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-brand-muted">Subtotal</span>
              <span className="font-display font-semibold text-lg text-brand-dark">
                {formatPrice(subtotal)}
              </span>
            </div>

            {/* Delivery note */}
            <p className="text-xs text-brand-muted text-center">
              🚚 Free delivery within Nairobi · Shipping calculated at checkout
            </p>

            {/* Actions */}
            <div className="space-y-2">
              <Link
                href="/checkout"
                onClick={toggleCart}
                className="btn-primary w-full text-center"
              >
                Proceed to Checkout
              </Link>
              <Link
                href="/cart"
                onClick={toggleCart}
                className="btn-ghost w-full text-center text-sm"
              >
                View Full Cart
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
