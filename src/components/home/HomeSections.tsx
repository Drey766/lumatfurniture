"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight, CheckCircle2, Truck, Wrench, ShieldCheck, Star, MessageCircle,
} from "lucide-react";
import ProductCard from "@/components/shop/ProductCard";
import { PRODUCT_CATEGORIES } from "@/lib/utils";
import type { Product } from "@/types";

// ── Scrolling marquee of brand partners/quality badges ─────────────────
const MARQUEE_ITEMS = [
  "🏆 Premium Quality",
  "🚚 Kenya-Wide Delivery",
  "🔧 Professional Assembly",
  "💼 Corporate Orders Welcome",
  "⭐ 5,000+ Happy Clients",
  "🛡️ 1-Year Warranty",
  "📦 47 Counties Served",
  "🪑 385+ Products",
];

export function MarqueeBar() {
  // Duplicate items so the CSS animation loops seamlessly
  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div className="bg-brand-dark text-white py-3 overflow-hidden">
      <div className="flex animate-marquee whitespace-nowrap">
        {items.map((item, i) => (
          <span
            key={`marquee-${i}`}
            className="inline-flex items-center gap-2 mx-8 text-sm font-medium text-brand-beige"
          >
            {item}
            <span className="text-brand-wood mx-2">•</span>
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Featured products grid ─────────────────────────────────────────────
export function FeaturedProducts({ products }: { products: Product[] }) {
  return (
    <section className="section-padding bg-brand-white">
      <div className="container-site">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <span className="section-tag">Curated for You</span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-brand-dark">
              Featured Pieces
            </h2>
          </div>
          <Link
            href="/shop?featured=true"
            className="mt-4 md:mt-0 btn-outline py-2 px-5 text-sm self-start md:self-auto"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 4-column product grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Category showcase — large image cards ─────────────────────────────
export function CategoryShowcase() {
  return (
    <section className="section-padding bg-brand-light">
      <div className="container-site">
        <div className="text-center mb-12">
          <span className="section-tag mx-auto justify-center">Browse by Category</span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-brand-dark mt-2">
            Find Your Style
          </h2>
          <p className="text-brand-muted mt-3 max-w-xl mx-auto">
            From executive office setups to cosy living rooms — we have everything you need.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {PRODUCT_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-brand-beige"
            >
              <Image
                src={cat.image}
                alt={cat.label}
                fill
                sizes="(max-width: 640px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/80 via-brand-dark/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="font-display text-white font-semibold text-sm md:text-base">
                  {cat.label}
                </h3>
                <p className="text-white/60 text-xs mt-0.5 hidden md:block">
                  {cat.description}
                </p>
              </div>
              {/* Hover arrow */}
              <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/0 group-hover:bg-white/20 flex items-center justify-center transition-all">
                <ArrowRight className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Why Choose Us ─────────────────────────────────────────────────────
export function WhyChooseUs() {
  const reasons = [
    {
      icon: ShieldCheck,
      title: "Quality Guaranteed",
      desc: "Every piece is inspected before delivery. We stand behind our products with a 12-month warranty.",
    },
    {
      icon: Truck,
      title: "Kenya-Wide Delivery",
      desc: "Same-day delivery in Nairobi. 5–7 day delivery to any of Kenya's 47 counties.",
    },
    {
      icon: Wrench,
      title: "Professional Assembly",
      desc: "Add our assembly service at checkout — our experts will set it up perfectly in your space.",
    },
    {
      icon: CheckCircle2,
      title: "After-Sales Support",
      desc: "Our team is always a WhatsApp message away for any queries, replacements, or advice.",
    },
  ];

  return (
    <section className="section-padding bg-brand-charcoal">
      <div className="container-site">
        <div className="text-center mb-12">
          <span className="section-tag mx-auto justify-center text-brand-gold">
            Why Lumat
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mt-2">
            Why 5,000+ Customers Choose Us
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {reasons.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/8 transition-colors"
            >
              <div className="w-12 h-12 rounded-xl bg-brand-wood/20 flex items-center justify-center mb-4">
                <Icon className="w-6 h-6 text-brand-gold" />
              </div>
              <h3 className="font-display text-white font-semibold text-lg mb-2">
                {title}
              </h3>
              <p className="text-brand-muted text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Corporate / Bulk Order CTA ─────────────────────────────────────────
export function CorporateCTA() {
  return (
    <section className="py-16 bg-brand-wood">
      <div className="container-site">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-3">
              Furnishing an Office or Hotel?
            </h2>
            <p className="text-white/80 text-lg max-w-xl">
              We offer bulk pricing, custom configurations, and dedicated account managers
              for corporate and hospitality clients across Kenya.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <a
              href="https://wa.me/254700000000?text=Hello%2C%20I%27d%20like%20to%20discuss%20a%20bulk%20furniture%20order"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-dark px-8 py-4 text-base"
            >
              WhatsApp Us
            </a>
            <Link href="/contact" className="btn-outline border-white text-white hover:bg-white hover:text-brand-dark px-8 py-4 text-base">
              Contact Sales
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Testimonials ───────────────────────────────────────────────────────
const TESTIMONIALS = [
  {
    name: "James Kamau",
    role: "Operations Manager, Nairobi CBD",
    text: "Furnished our entire 50-person office in under a week. The chairs are incredibly comfortable and the delivery was seamless. Highly recommend Lumat for corporate orders.",
    rating: 5,
  },
  {
    name: "Wanjiku Muthoni",
    role: "Interior Designer",
    text: "As a designer, I'm picky about quality. Lumat consistently delivers products that match the photos, with prompt delivery and great after-sales support. My go-to supplier.",
    rating: 5,
  },
  {
    name: "David Odhiambo",
    role: "Home buyer, Kisumu",
    text: "I was worried about ordering furniture upcountry, but the team kept me updated throughout. The dining set arrived in perfect condition. Will order again!",
    rating: 5,
  },
];

export function Testimonials() {
  return (
    <section className="section-padding bg-brand-light">
      <div className="container-site">
        <div className="text-center mb-12">
          <span className="section-tag mx-auto justify-center">Customer Stories</span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-brand-dark mt-2">
            What Our Clients Say
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <div key={`testimonial-${i}`} className="card p-6">
              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {[...Array(t.rating)].map((_, s) => (
                  <Star
                    key={`t-star-${i}-${s}`}
                    className="w-4 h-4 text-brand-gold fill-brand-gold"
                  />
                ))}
              </div>
              <p className="text-brand-dark/80 text-sm leading-relaxed mb-5 italic">
                &ldquo;{t.text}&rdquo;
              </p>
              <div>
                <p className="font-semibold text-brand-dark text-sm">{t.name}</p>
                <p className="text-xs text-brand-muted">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── WhatsApp Consultation CTA ─────────────────────────────────────────
export function WhatsAppCTA() {
  return (
    <section className="py-12 bg-brand-white border-t border-brand-beige">
      <div className="container-site text-center">
        <MessageCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
        <h2 className="font-display text-3xl font-bold text-brand-dark mb-3">
          Not sure what you need?
        </h2>
        <p className="text-brand-muted mb-6 max-w-lg mx-auto">
          Chat with our furniture experts on WhatsApp. We&apos;ll help you pick the
          perfect pieces for your budget and space — no pressure.
        </p>
        <a
          href="https://wa.me/254700000000?text=Hello%2C%20I%27d%20like%20some%20help%20choosing%20furniture"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-green-500 text-white font-semibold px-8 py-4 rounded-xl hover:bg-green-600 transition-colors text-base"
        >
          <MessageCircle className="w-5 h-5" />
          Chat on WhatsApp
        </a>
      </div>
    </section>
  );
}
