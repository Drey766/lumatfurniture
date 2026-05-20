"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2, Loader2, Phone, MapPin, Calendar, Wrench, ShieldCheck
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { formatPrice, getShippingFee, KENYA_COUNTIES } from "@/lib/utils";
import type { Address } from "@/types";
import toast from "react-hot-toast";

type Step = "address" | "payment" | "confirmed";

export default function CheckoutPage() {
  const { state, subtotal, clearCart } = useCart();
  const { user, profile } = useAuth();

  const [step, setStep] = useState<Step>("address");
  const [orderId, setOrderId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [assembly, setAssembly] = useState(false);
  const [mpesaPhone, setMpesaPhone] = useState(profile?.phone ?? "");

  const [address, setAddress] = useState<Address>({
    full_name: profile?.full_name ?? "",
    phone: profile?.phone ?? "",
    email: user?.email ?? "",
    county: "Nairobi",
    town: "",
    street: "",
    postal_code: "",
  });

  const shippingFee = getShippingFee(address.county);
  const assemblyFee = assembly ? 500 : 0;
  const total = subtotal + shippingFee + assemblyFee;

  if (state.items.length === 0 && step !== "confirmed") {
    return (
      <div className="min-h-screen bg-brand-white flex flex-col items-center justify-center text-center py-24">
        <h1 className="font-display text-3xl font-bold text-brand-dark mb-4">Your cart is empty</h1>
        <Link href="/shop" className="btn-primary">Continue Shopping</Link>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    if (!mpesaPhone.trim()) {
      toast.error("Please enter your M-Pesa phone number");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: state.items.map((item) => ({
            product_id: item.product.id,
            name: item.product.name,
            price: item.product.price,
            quantity: item.quantity,
            image: item.product.images[0] ?? "",
          })),
          shipping_address: address,
          assembly,
          subtotal,
          shipping_fee: shippingFee,
          assembly_fee: assemblyFee,
          total,
          mpesa_phone: mpesaPhone,
          user_id: user?.id ?? null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Order failed");

      setOrderId(data.order_id);
      clearCart();
      setStep("confirmed");
      toast.success("Order placed! Check your phone for M-Pesa prompt.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // ── Confirmed screen ───────────────────────────────────────────────
  if (step === "confirmed") {
    return (
      <div className="min-h-screen bg-brand-white flex flex-col items-center justify-center text-center py-24 px-4">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-10 h-10 text-green-500" />
        </div>
        <h1 className="font-display text-4xl font-bold text-brand-dark mb-3">Order Confirmed!</h1>
        <p className="text-brand-muted text-lg mb-2">Thank you for your order.</p>
        {orderId && (
          <p className="text-sm text-brand-muted mb-6 font-mono bg-brand-light px-4 py-2 rounded-lg">
            Order ID: <strong>{orderId}</strong>
          </p>
        )}
        <p className="text-brand-muted max-w-md mb-8">
          An M-Pesa payment prompt has been sent to your phone. Complete the payment
          to confirm your order. Our team will contact you shortly.
        </p>
        <div className="flex gap-4">
          <Link href="/shop" className="btn-primary">Continue Shopping</Link>
          <a
            href="https://wa.me/254700000000"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline"
          >
            Contact Us
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-white">
      <div className="bg-brand-light border-b border-brand-beige">
        <div className="container-site py-8">
          <h1 className="font-display text-4xl font-bold text-brand-dark">Checkout</h1>
          {/* Step indicator */}
          <div className="flex items-center gap-3 mt-4">
            {(["address", "payment"] as Step[]).map((s, i) => (
              <div key={s} className="flex items-center gap-3">
                {i > 0 && <div className="h-px w-12 bg-brand-beige" />}
                <div className={`flex items-center gap-2 text-sm font-medium ${step === s ? "text-brand-wood" : "text-brand-muted"}`}>
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step === s ? "bg-brand-wood text-white" : "bg-brand-beige text-brand-muted"}`}>
                    {i + 1}
                  </span>
                  <span className="capitalize">{s === "address" ? "Delivery Details" : "Payment"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container-site py-10">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* ── Form ─────────────────────────────────────────────── */}
          <div className="flex-1">
            {step === "address" && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-bold text-brand-dark flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-brand-wood" />
                  Delivery Address
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Full Name *</label>
                    <input className="input" value={address.full_name} onChange={(e) => setAddress({ ...address, full_name: e.target.value })} placeholder="Jane Wambui" required />
                  </div>
                  <div>
                    <label className="label">Phone Number *</label>
                    <input className="input" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} placeholder="0712 345 678" required />
                  </div>
                  <div>
                    <label className="label">Email Address *</label>
                    <input type="email" className="input" value={address.email} onChange={(e) => setAddress({ ...address, email: e.target.value })} placeholder="jane@example.com" required />
                  </div>
                  <div>
                    <label className="label">County *</label>
                    <select className="input" value={address.county} onChange={(e) => setAddress({ ...address, county: e.target.value })}>
                      {KENYA_COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Town / Estate *</label>
                    <input className="input" value={address.town} onChange={(e) => setAddress({ ...address, town: e.target.value })} placeholder="Westlands" required />
                  </div>
                  <div>
                    <label className="label">Street / Building</label>
                    <input className="input" value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} placeholder="Mpaka Road, Apt 4B" />
                  </div>
                </div>

                {/* Assembly toggle */}
                <div className="card p-5">
                  <label className="flex items-start gap-4 cursor-pointer">
                    <div className="relative mt-0.5">
                      <input
                        type="checkbox"
                        checked={assembly}
                        onChange={(e) => setAssembly(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-10 h-6 bg-brand-beige rounded-full peer-checked:bg-brand-wood transition-colors" />
                      <div className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4 shadow" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <Wrench className="w-4 h-4 text-brand-wood" />
                        <p className="font-semibold text-brand-dark">Include Assembly Service</p>
                        <span className="badge-new">+KSh 500</span>
                      </div>
                      <p className="text-sm text-brand-muted mt-1">
                        Our team will assemble and set up your furniture in your chosen space.
                      </p>
                    </div>
                  </label>
                </div>

                {/* Delivery date preference */}
                <div>
                  <label className="label flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" />
                    Preferred Delivery Date (optional)
                  </label>
                  <input
                    type="date"
                    className="input"
                    min={new Date(Date.now() + 2 * 86400000).toISOString().split("T")[0]}
                  />
                </div>

                <button
                  onClick={() => {
                    if (!address.full_name || !address.phone || !address.email || !address.town) {
                      toast.error("Please fill in all required fields");
                      return;
                    }
                    setStep("payment");
                  }}
                  className="btn-primary w-full py-4 text-base"
                >
                  Continue to Payment
                </button>
              </div>
            )}

            {step === "payment" && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-bold text-brand-dark flex items-center gap-2">
                  <Phone className="w-5 h-5 text-brand-wood" />
                  M-Pesa Payment
                </h2>

                <div className="bg-green-50 border border-green-200 rounded-xl p-5">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold text-brand-dark">Secure M-Pesa STK Push</p>
                      <p className="text-sm text-brand-muted mt-1">
                        Enter your Safaricom M-Pesa number. You&apos;ll receive a payment prompt
                        on your phone. Enter your PIN to complete the payment securely.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="label">M-Pesa Phone Number *</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted text-sm">+254</span>
                    <input
                      className="input pl-14"
                      value={mpesaPhone.replace(/^\+?254/, "").replace(/^0/, "")}
                      onChange={(e) => setMpesaPhone("254" + e.target.value.replace(/\D/g, ""))}
                      placeholder="712 345 678"
                      maxLength={9}
                    />
                  </div>
                  <p className="text-xs text-brand-muted mt-1">
                    Enter Safaricom number only. Must have sufficient M-Pesa balance.
                  </p>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep("address")} className="btn-ghost border border-brand-beige flex-1">
                    Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className="btn-primary flex-1 py-4"
                  >
                    {loading ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
                    ) : (
                      `Pay ${formatPrice(total)} via M-Pesa`
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── Order summary sidebar ─────────────────────────────── */}
          <div className="lg:w-80 shrink-0">
            <div className="card p-6 sticky top-24">
              <h3 className="font-display font-semibold text-brand-dark mb-4">Order Summary</h3>
              <div className="space-y-3 mb-5">
                {state.items.map((item) => (
                  <div key={item.product.slug} className="flex justify-between text-sm">
                    <span className="text-brand-dark/80 flex-1 mr-2 line-clamp-1">
                      {item.product.name} ×{item.quantity}
                    </span>
                    <span className="font-medium text-brand-dark shrink-0">
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-brand-beige pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-brand-muted">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-brand-muted">
                  <span>Shipping ({address.county})</span>
                  <span>{shippingFee === 0 ? "Free" : formatPrice(shippingFee)}</span>
                </div>
                {assembly && (
                  <div className="flex justify-between text-brand-muted">
                    <span>Assembly Service</span>
                    <span>KSh 500</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-brand-dark text-base border-t border-brand-beige pt-2">
                  <span>Total</span>
                  <span className="font-display text-lg">{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
