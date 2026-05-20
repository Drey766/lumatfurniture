"use client";

// Footer MUST be "use client" — it contains an onSubmit newsletter form handler

import { useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, Facebook, Instagram, Twitter } from "lucide-react";
import { supabase } from "@/lib/supabase";
import toast from "react-hot-toast";

const FOOTER_LINKS = {
  Shop: [
    { label: "Office Chairs", href: "/shop?category=office-chairs" },
    { label: "Desks & Workstations", href: "/shop?category=desks" },
    { label: "Sofas & Couches", href: "/shop?category=sofas" },
    { label: "Dining & Kitchen", href: "/shop?category=dining" },
    { label: "Gaming Chairs", href: "/shop?category=gaming" },
    { label: "Storage & Cabinets", href: "/shop?category=storage" },
  ],
  Company: [
    { label: "About Us", href: "/contact" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
    { label: "Careers", href: "/contact" },
  ],
  Support: [
    { label: "Delivery Info", href: "/contact#faq" },
    { label: "Returns Policy", href: "/contact#faq" },
    { label: "Assembly Service", href: "/contact#faq" },
    { label: "Warranty", href: "/contact#faq" },
  ],
};

export default function Footer() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Newsletter subscription — saves email to newsletter_subscribers table
  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setSubmitting(true);
    try {
      const db = supabase();
      const { error } = await db
        .from("newsletter_subscribers")
        .insert({ email: email.trim() });

      if (error?.code === "23505") {
        toast("You&apos;re already subscribed!", { icon: "📬" });
      } else if (error) {
        toast.error("Something went wrong. Please try again.");
      } else {
        toast.success("Subscribed! Welcome to the Lumat family.");
        setEmail("");
      }
    } catch {
      toast.error("Connection error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-brand-charcoal text-brand-beige">
      {/* ── Main footer content ────────────────────────────────────── */}
      <div className="container-site py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <Link href="/" className="font-display text-2xl font-bold text-white mb-4 block">
              LUMAT<span className="text-brand-gold">.</span>
            </Link>
            <p className="text-sm text-brand-muted leading-relaxed mb-6 max-w-xs">
              Kenya&apos;s premium furniture destination. Transforming offices and homes
              with quality furniture since 2018.
            </p>

            {/* Contact info */}
            <ul className="space-y-3 text-sm mb-6">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-brand-gold mt-0.5 shrink-0" />
                <span className="text-brand-muted">Industrial Area, Nairobi, Kenya</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-brand-gold shrink-0" />
                <a href="tel:+254700000000" className="text-brand-muted hover:text-white transition-colors">
                  +254 700 000 000
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-brand-gold shrink-0" />
                <a href="mailto:info@lumatfurniture.co.ke" className="text-brand-muted hover:text-white transition-colors">
                  info@lumatfurniture.co.ke
                </a>
              </li>
            </ul>

            {/* Social icons */}
            <div className="flex gap-3">
              {[
                { icon: Facebook, href: "#", label: "Facebook" },
                { icon: Instagram, href: "#", label: "Instagram" },
                { icon: Twitter, href: "#", label: "Twitter" },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-brand-muted hover:text-white hover:bg-brand-wood transition-all"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Nav link columns */}
          {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
            <div key={heading}>
              <h4 className="text-white font-semibold text-sm mb-4">{heading}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-brand-muted hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter */}
        <div className="mt-12 pt-10 border-t border-white/10">
          <div className="max-w-md">
            <h4 className="text-white font-display text-lg font-semibold mb-2">
              Get furniture tips & exclusive offers
            </h4>
            <p className="text-sm text-brand-muted mb-4">
              Join 5,000+ Kenyan homes and offices. No spam, just good furniture news.
            </p>
            {/* onSubmit form — reason this component is "use client" */}
            <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="flex-1 bg-white/10 border border-white/20 text-white placeholder:text-brand-muted text-sm rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-transparent"
                required
              />
              <button
                type="submit"
                disabled={submitting}
                className="bg-brand-gold text-brand-dark font-semibold text-sm px-5 py-2.5 rounded-lg hover:bg-brand-gold/80 transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                {submitting ? "..." : "Subscribe"}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ─────────────────────────────────────────────── */}
      <div className="border-t border-white/10">
        <div className="container-site py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-brand-muted">
          <p>© {new Date().getFullYear()} Lumat Furniture Kenya. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/contact" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/contact" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
