"use client";

import { useState } from "react";
import {
  MapPin, Phone, Mail, MessageCircle, Clock, ChevronDown, ChevronUp, Send, Loader2
} from "lucide-react";
import toast from "react-hot-toast";

const FAQ_ITEMS = [
  {
    q: "How long does delivery take?",
    a: "Within Nairobi, delivery takes 2–3 business days. For nearby counties (Kiambu, Machakos, Kajiado, Murang'a, Nakuru) it's 3–5 days. All other counties receive delivery within 5–7 business days.",
  },
  {
    q: "Do you offer assembly services?",
    a: "Yes! You can add our professional assembly service at checkout for KSh 500. Our trained technicians will assemble and set up your furniture in the exact spot you want it.",
  },
  {
    q: "What is your returns policy?",
    a: "We accept returns within 7 days of delivery for items in original, unused condition. Delivery fees are non-refundable. For damaged or defective items, we offer free replacement within the warranty period.",
  },
  {
    q: "Is there a warranty on your furniture?",
    a: "All products come with a 12-month manufacturer warranty covering defects in materials and workmanship. Gaming chairs have an 18-month warranty. This does not cover normal wear and tear.",
  },
  {
    q: "Can I visit your showroom before buying?",
    a: "Absolutely! Our showroom is located in Industrial Area, Nairobi and is open Monday to Saturday, 8am–6pm. You can see and test most of our chair and sofa range in person.",
  },
  {
    q: "Do you deliver outside Nairobi?",
    a: "Yes, we deliver to all 47 Kenyan counties. Delivery to upcountry locations is via reliable courier partners. Costs vary by distance — you'll see the exact fee at checkout.",
  },
  {
    q: "Can I order in bulk for my office or hotel?",
    a: "Yes, we love corporate and bulk orders! We offer special pricing, customisation options, and dedicated support for large orders. Contact us on WhatsApp or email to discuss your requirements.",
  },
  {
    q: "How does M-Pesa payment work?",
    a: "At checkout, enter your Safaricom number. You'll receive an M-Pesa STK push prompt on your phone — simply enter your PIN to complete payment. Your order is confirmed automatically.",
  },
];

export default function ContactPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "", email: "", phone: "", subject: "", message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    // Simulate form submission — in production, send to an API route
    await new Promise((r) => setTimeout(r, 1200));
    toast.success("Message sent! We'll respond within 24 hours.");
    setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-brand-white">
      {/* Header */}
      <div className="bg-brand-light border-b border-brand-beige">
        <div className="container-site py-14 text-center">
          <span className="section-tag mx-auto justify-center">Get in Touch</span>
          <h1 className="font-display text-5xl font-bold text-brand-dark mt-2">Contact Us</h1>
          <p className="text-brand-muted mt-3 max-w-lg mx-auto">
            Our team is ready to help you find the perfect furniture for your space.
          </p>
        </div>
      </div>

      <div className="container-site section-padding">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* ── Left: Contact info + map ────────────────────────── */}
          <div>
            <h2 className="font-display text-2xl font-bold text-brand-dark mb-6">
              Visit Our Showroom
            </h2>

            {/* Info cards */}
            <div className="space-y-4 mb-8">
              {[
                {
                  icon: MapPin,
                  title: "Showroom Address",
                  detail: "Industrial Area, Kampala Road, Nairobi, Kenya",
                },
                {
                  icon: Phone,
                  title: "Phone / WhatsApp",
                  detail: "+254 700 000 000",
                  href: "tel:+254700000000",
                },
                {
                  icon: Mail,
                  title: "Email",
                  detail: "info@lumatfurniture.co.ke",
                  href: "mailto:info@lumatfurniture.co.ke",
                },
                {
                  icon: Clock,
                  title: "Showroom Hours",
                  detail: "Mon – Sat: 8:00 AM – 6:00 PM · Sun: Closed",
                },
              ].map(({ icon: Icon, title, detail, href }) => (
                <div key={title} className="card p-4 flex items-start gap-4">
                  <div className="w-10 h-10 bg-brand-wood/10 rounded-xl flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-brand-wood" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-brand-muted uppercase tracking-wider mb-0.5">
                      {title}
                    </p>
                    {href ? (
                      <a href={href} className="text-brand-dark font-medium hover:text-brand-wood transition-colors">
                        {detail}
                      </a>
                    ) : (
                      <p className="text-brand-dark font-medium">{detail}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* WhatsApp CTA */}
            <a
              href="https://wa.me/254700000000?text=Hello%2C%20I%27d%20like%20to%20enquire%20about%20your%20furniture"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 w-full py-4 bg-green-500 text-white font-semibold rounded-xl hover:bg-green-600 transition-colors mb-8"
            >
              <MessageCircle className="w-5 h-5" />
              Chat on WhatsApp — Instant Response
            </a>

            {/* Google Maps embed placeholder */}
            <div className="w-full h-56 bg-brand-light rounded-2xl border border-brand-beige flex items-center justify-center text-brand-muted">
              <div className="text-center">
                <MapPin className="w-8 h-8 mx-auto mb-2 text-brand-wood" />
                <p className="text-sm">Map — Industrial Area, Nairobi</p>
                <a
                  href="https://maps.google.com/?q=Industrial+Area+Nairobi+Kenya"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-brand-wood hover:underline mt-1 block"
                >
                  Open in Google Maps →
                </a>
              </div>
            </div>

            {/* Corporate CTA banner */}
            <div className="mt-8 bg-brand-charcoal rounded-2xl p-6 text-white">
              <h3 className="font-display text-lg font-bold mb-2">Bulk / Corporate Orders?</h3>
              <p className="text-brand-muted text-sm mb-4">
                Furnishing an office, hotel, or school? We offer custom pricing, dedicated account
                management, and project coordination for large orders.
              </p>
              <a
                href="https://wa.me/254700000000?text=Hello%2C%20I%27d%20like%20to%20discuss%20a%20bulk%20furniture%20order"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-dark text-sm"
              >
                Discuss Bulk Pricing
              </a>
            </div>
          </div>

          {/* ── Right: Contact form ──────────────────────────────── */}
          <div>
            <h2 className="font-display text-2xl font-bold text-brand-dark mb-6">
              Send Us a Message
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Full Name *</label>
                  <input
                    className="input"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Jane Wambui"
                    required
                  />
                </div>
                <div>
                  <label className="label">Email *</label>
                  <input
                    type="email"
                    className="input"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="jane@example.com"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Phone</label>
                  <input
                    className="input"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="0712 345 678"
                  />
                </div>
                <div>
                  <label className="label">Subject *</label>
                  <select
                    className="input"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    required
                  >
                    <option value="">Select a subject</option>
                    <option>Product Enquiry</option>
                    <option>Delivery Question</option>
                    <option>Bulk / Corporate Order</option>
                    <option>After-Sales Support</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Message *</label>
                <textarea
                  className="input min-h-[140px] resize-y"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Tell us what you're looking for…"
                  required
                />
              </div>
              <button type="submit" disabled={submitting} className="btn-primary w-full py-4">
                {submitting ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</>
                ) : (
                  <><Send className="w-4 h-4" /> Send Message</>
                )}
              </button>
            </form>

            {/* ── FAQ Section ──────────────────────────────────── */}
            <div className="mt-14" id="faq">
              <h2 className="font-display text-2xl font-bold text-brand-dark mb-6">
                Frequently Asked Questions
              </h2>
              <div className="space-y-2">
                {FAQ_ITEMS.map((item, i) => (
                  <div key={`faq-${i}`} className="card">
                    <button
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className="w-full flex items-center justify-between px-5 py-4 text-left"
                    >
                      <span className="font-medium text-brand-dark text-sm pr-4">{item.q}</span>
                      {openFaq === i ? (
                        <ChevronUp className="w-4 h-4 text-brand-wood shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-brand-muted shrink-0" />
                      )}
                    </button>
                    {openFaq === i && (
                      <div className="px-5 pb-4 text-sm text-brand-muted leading-relaxed border-t border-brand-beige pt-3">
                        {item.a}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
