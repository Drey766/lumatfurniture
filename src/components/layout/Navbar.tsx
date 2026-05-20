"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingCart,
  Heart,
  Menu,
  X,
  User,
  LogOut,
  Settings,
  ChevronDown,
  Phone,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import AuthModal from "@/components/ui/AuthModal";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { itemCount, toggleCart } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { user, profile, isAdmin, signOut } = useAuth();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Detect scroll to apply frosted glass background
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => setMobileOpen(false), [pathname]);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          scrolled
            ? "bg-brand-white/95 backdrop-blur-md shadow-sm border-b border-brand-beige"
            : "bg-brand-white/80 backdrop-blur-sm"
        )}
      >
        {/* ── Top bar — WhatsApp CTA ─────────────────────────────────── */}
        <div className="bg-brand-dark text-brand-beige text-xs py-2 hidden md:block">
          <div className="container-site flex items-center justify-between">
            <span>Kenya&apos;s Premium Furniture Store — Delivery across all 47 counties</span>
            <a
              href="https://wa.me/254700000000?text=Hello%2C%20I%27d%20like%20to%20enquire%20about%20your%20furniture"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-brand-gold hover:text-white transition-colors"
            >
              <Phone className="w-3 h-3" />
              Chat with us on WhatsApp
            </a>
          </div>
        </div>

        {/* ── Main nav bar ───────────────────────────────────────────── */}
        <nav className="container-site">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link
              href="/"
              className="font-display text-xl font-bold text-brand-dark hover:text-brand-wood transition-colors"
            >
              LUMAT<span className="text-brand-wood">.</span>
            </Link>

            {/* Desktop nav links */}
            <ul className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                      pathname === link.href
                        ? "text-brand-wood bg-brand-wood/8"
                        : "text-brand-dark hover:text-brand-wood hover:bg-brand-light"
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Right — actions */}
            <div className="flex items-center gap-1">
              {/* Wishlist */}
              <Link
                href="/wishlist"
                className="relative p-2 rounded-lg text-brand-dark hover:text-brand-wood hover:bg-brand-light transition-all"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-brand-wood text-white text-[10px] font-bold flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <button
                onClick={toggleCart}
                className="relative p-2 rounded-lg text-brand-dark hover:text-brand-wood hover:bg-brand-light transition-all"
                aria-label="Shopping cart"
              >
                <ShoppingCart className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-brand-wood text-white text-[10px] font-bold flex items-center justify-center animate-ping-once">
                    {itemCount}
                  </span>
                )}
              </button>

              {/* User menu / Sign In */}
              {user ? (
                <div className="relative hidden md:block">
                  <button
                    onClick={() => setUserMenuOpen((v) => !v)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-brand-dark hover:bg-brand-light transition-all"
                  >
                    <User className="w-4 h-4" />
                    <span className="max-w-[100px] truncate">
                      {profile?.full_name?.split(" ")[0] ?? "Account"}
                    </span>
                    <ChevronDown className="w-3 h-3" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-brand-beige rounded-xl shadow-lg py-1 z-50 animate-fade-in">
                      {isAdmin && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-brand-dark hover:bg-brand-light transition-colors"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Settings className="w-4 h-4" />
                          Admin Dashboard
                        </Link>
                      )}
                      <button
                        onClick={() => { signOut(); setUserMenuOpen(false); }}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setAuthModalOpen(true)}
                  className="hidden md:flex btn-primary py-2 px-4 text-sm"
                >
                  Sign In
                </button>
              )}

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileOpen((v) => !v)}
                className="md:hidden p-2 rounded-lg text-brand-dark hover:bg-brand-light transition-all"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </nav>

        {/* ── Mobile nav ─────────────────────────────────────────────── */}
        {mobileOpen && (
          <div className="md:hidden bg-white border-t border-brand-beige animate-slide-up">
            <ul className="container-site py-4 space-y-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "block px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                      pathname === link.href
                        ? "text-brand-wood bg-brand-light"
                        : "text-brand-dark hover:bg-brand-light"
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="pt-2 border-t border-brand-beige">
                {user ? (
                  <button
                    onClick={signOut}
                    className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-600"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                ) : (
                  <button
                    onClick={() => { setAuthModalOpen(true); setMobileOpen(false); }}
                    className="btn-primary w-full"
                  >
                    Sign In / Register
                  </button>
                )}
              </li>
            </ul>
          </div>
        )}
      </header>

      {/* Spacer so content isn't hidden behind fixed navbar */}
      <div className="h-16" />
      {/* Top bar spacer on desktop */}
      <div className="hidden md:block h-8" />

      {/* Auth modal */}
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />

      {/* Backdrop for user dropdown */}
      {userMenuOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setUserMenuOpen(false)}
        />
      )}
    </>
  );
}
