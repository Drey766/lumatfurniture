"use client";

// Home page MUST be "use client" with useEffect — server-side Supabase fetch
// throws TypeError: fetch failed in local development environments.

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import HeroSection from "@/components/home/HeroSection";
import {
  MarqueeBar,
  FeaturedProducts,
  CategoryShowcase,
  WhyChooseUs,
  CorporateCTA,
  Testimonials,
  WhatsAppCTA,
} from "@/components/home/HomeSections";
import type { Product } from "@/types";

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFeatured() {
      const db = supabase();
      const { data } = await db
        .from("products")
        .select("*")
        .eq("is_featured", true)
        .eq("in_stock", true)
        .order("created_at", { ascending: false })
        .limit(8);

      if (data) setFeatured(data as Product[]);
      setLoading(false);
    }

    fetchFeatured();
  }, []);

  return (
    <>
      {/* Full-width hero — no container constraint */}
      <HeroSection />

      {/* Scrolling marquee strip */}
      <MarqueeBar />

      {/* Featured products grid — 8 products */}
      {!loading && <FeaturedProducts products={featured} />}
      {loading && (
        <section className="section-padding bg-brand-white">
          <div className="container-site">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div
                  key={`skeleton-${i}`}
                  className="card animate-pulse"
                >
                  <div className="aspect-square bg-brand-beige" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 bg-brand-beige rounded w-1/3" />
                    <div className="h-4 bg-brand-beige rounded w-3/4" />
                    <div className="h-4 bg-brand-beige rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8 category image cards */}
      <CategoryShowcase />

      {/* 4 reasons to choose us */}
      <WhyChooseUs />

      {/* Corporate bulk order banner */}
      <CorporateCTA />

      {/* Customer testimonials */}
      <Testimonials />

      {/* WhatsApp consultation CTA */}
      <WhatsAppCTA />
    </>
  );
}
