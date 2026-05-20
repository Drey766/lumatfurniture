"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Minus, Plus, Trash2, Tag, Truck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice, getShippingFee, KENYA_COUNTIES } from "@/lib/utils";

export default function CartPage() {
  const { state, removeItem, updateQty, subtotal } = useCart();
  const [county, setCounty] = useState("Nairobi");
  const [promoCode, setPromoCode] = useState("");

  const shippingFee = getShippingFee(county);
  const total = subtotal + shippingFee;

  if (state.items.length === 0) {
    return (
      <div className="min-h-screen bg-brand-white flex flex-col items-center justify-center text-center py-24">
        <ShoppingBag className="w-16 h-16 text-brand-beige mb-6" />
        <h1 className="font-display text-3xl font-bold text-brand-dark mb-3">Your cart is empty</h1>
        <p className="text-brand-muted mb-8">Add some beautiful furniture to get started</p>
        <Link href="/shop" className="btn-primary">Browse Collection</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-white">
      <div className="bg-brand-light border-b border-brand-beige">
        <div className="container-site py-10">
          <h1 className="font-display text-4xl font-bold text-brand-dark">Shopping Cart</h1>
          <p className="text-brand-muted mt-1">{state.items.length} item{state.items.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      <div className="container-site py-10">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Items list */}
          <div className="flex-1 space-y-4">
            {state.items.map((item) => (
              <div key={item.product.slug} className="card p-5 flex gap-5">
                <div className="w-24 h-24 rounded-xl overflow-hidden bg-white flex-shrink-0">
                  <Image
                    src={item.product.images[0] ?? "https://placehold.co/96x96"}
                    alt={item.product.name}
                    width={96}
                    height={96}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/shop/${item.product.slug}`} className="font-medium text-brand-dark hover:text-brand-wood transition-colors line-clamp-2">
                    {item.product.name}
                  </Link>
                  <p className="text-xs text-brand-muted capitalize mt-1">
                    {item.product.category.replace("-", " ")}
                  </p>
                  {item.selected_colour && (
                    <p className="text-xs text-brand-muted mt-0.5">Colour: {item.selected_colour}</p>
                  )}
                  <p className="text-sm font-semibold text-brand-wood mt-2">
                    {formatPrice(item.product.price)}
                  </p>
                </div>
                <div className="flex flex-col items-end justify-between">
                  <button onClick={() => removeItem(item.product.slug)} className="text-brand-muted hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-1 border border-brand-beige rounded-lg bg-white">
                    <button
                      onClick={() => updateQty(item.product.slug, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center text-brand-muted hover:text-brand-dark transition-colors"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(item.product.slug, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center text-brand-muted hover:text-brand-dark transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-brand-dark">
                    {formatPrice(item.product.price * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Order summary */}
          <div className="lg:w-80 shrink-0">
            <div className="card p-6 sticky top-24">
              <h2 className="font-display text-xl font-bold text-brand-dark mb-5">Order Summary</h2>

              {/* County selector for delivery estimate */}
              <div className="mb-4">
                <label className="label flex items-center gap-2">
                  <Truck className="w-3.5 h-3.5" />
                  Delivery County
                </label>
                <select
                  value={county}
                  onChange={(e) => setCounty(e.target.value)}
                  className="input"
                >
                  {KENYA_COUNTIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <p className="text-xs text-brand-muted mt-1">
                  {county === "Nairobi"
                    ? "🚚 Free delivery · 2–3 business days"
                    : ["Kiambu", "Machakos", "Kajiado", "Murang'a", "Nakuru"].includes(county)
                    ? `🚚 KSh 1,500 · 3–5 business days`
                    : `🚚 KSh 3,000 · 5–7 business days`}
                </p>
              </div>

              {/* Promo code */}
              <div className="mb-5">
                <label className="label flex items-center gap-2">
                  <Tag className="w-3.5 h-3.5" />
                  Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Enter code"
                    className="input flex-1"
                  />
                  <button className="btn-outline py-3 px-4 text-sm">Apply</button>
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-2 text-sm border-t border-brand-beige pt-4 mb-5">
                <div className="flex justify-between text-brand-muted">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-brand-muted">
                  <span>Shipping ({county})</span>
                  <span>{shippingFee === 0 ? "Free" : formatPrice(shippingFee)}</span>
                </div>
                <div className="flex justify-between font-bold text-brand-dark text-base border-t border-brand-beige pt-2 mt-2">
                  <span>Total</span>
                  <span className="font-display text-lg">{formatPrice(total)}</span>
                </div>
              </div>

              <Link href="/checkout" className="btn-primary w-full text-center">
                Proceed to Checkout
              </Link>
              <Link href="/shop" className="btn-ghost w-full text-center text-sm mt-2">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
