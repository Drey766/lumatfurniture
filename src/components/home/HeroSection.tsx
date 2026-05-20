"use client";

import Link from "next/link";
import { ArrowRight, Star, Shield, Truck } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative min-h-[88vh] flex items-center overflow-hidden bg-brand-dark">
      {/* ── Background — rich dark wood texture overlay ───────────── */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600')",
        }}
      />
      {/* Gradient overlay — left side darker for text readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/95 via-brand-dark/70 to-brand-dark/20" />

      {/* ── Floating stat badges ───────────────────────────────────── */}
      {/* These appear to float on the right side of the hero image */}
      <div className="absolute right-8 top-1/4 hidden xl:flex flex-col gap-3 animate-fade-in">
        {[
          { label: "Products", value: "385+", icon: "🪑" },
          { label: "Happy Clients", value: "5,000+", icon: "⭐" },
          { label: "Counties Served", value: "47", icon: "📦" },
        ].map(({ label, value, icon }) => (
          <div
            key={label}
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-5 py-4 text-white"
          >
            <div className="text-2xl mb-1">{icon}</div>
            <div className="font-display text-2xl font-bold">{value}</div>
            <div className="text-xs text-white/70">{label}</div>
          </div>
        ))}
      </div>

      {/* ── Hero content ──────────────────────────────────────────── */}
      <div className="container-site relative z-10 py-24">
        <div className="max-w-2xl">
          {/* Eyebrow */}
          <div className="flex items-center gap-3 mb-6 animate-fade-in">
            <div className="h-px w-10 bg-brand-gold" />
            <span className="text-brand-gold text-xs font-medium uppercase tracking-[0.2em]">
              Premium Furniture — Nairobi, Kenya
            </span>
          </div>

          {/* Headline — Playfair Display for luxury feel */}
          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.1] mb-6 animate-slide-up">
            Furniture That{" "}
            <span className="text-brand-gold italic">Transforms</span>{" "}
            Your Space
          </h1>

          <p className="text-white/70 text-lg md:text-xl leading-relaxed mb-10 max-w-lg animate-slide-up">
            From executive offices to dream homes — explore 385+ premium furniture
            pieces with delivery across all 47 Kenyan counties.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-4 mb-12 animate-slide-up">
            <Link href="/shop" className="btn-primary text-base px-8 py-4">
              Shop Now
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="https://wa.me/254700000000?text=Hello%2C%20I%27d%20like%20to%20furnish%20my%20office%2Fhome"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-dark text-base px-8 py-4"
            >
              Get a Quote
            </a>
          </div>

          {/* Trust signals */}
          <div className="flex flex-wrap gap-6 animate-fade-in">
            {[
              { icon: Truck, text: "Free Nairobi Delivery" },
              { icon: Shield, text: "1-Year Warranty" },
              { icon: Star, text: "5,000+ Happy Clients" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-white/60">
                <Icon className="w-4 h-4 text-brand-gold" />
                <span className="text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Scroll indicator ──────────────────────────────────────── */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/40 animate-fade-in">
        <span className="text-xs uppercase tracking-widest">Scroll</span>
        <div className="w-px h-10 bg-gradient-to-b from-white/40 to-transparent" />
      </div>
    </section>
  );
}
