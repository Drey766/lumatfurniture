import type { Metadata } from "next";
import { Playfair_Display, DM_Sans } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/cart/CartDrawer";
import "./globals.css";

// ── Playfair Display — elegant serif for headings ──────────────────────
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

// ── DM Sans — clean, readable body font ───────────────────────────────
const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Lumat Furniture Kenya — Premium Office & Home Furniture",
    template: "%s | Lumat Furniture Kenya",
  },
  description:
    "Shop premium office chairs, executive desks, sofas, dining sets and more. Kenya's trusted furniture store with delivery across all 47 counties.",
  keywords: [
    "furniture Kenya",
    "office chairs Nairobi",
    "executive desk",
    "sofas Kenya",
    "furniture store Nairobi",
  ],
  openGraph: {
    siteName: "Lumat Furniture Kenya",
    locale: "en_KE",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable}`}>
      <body className="font-body bg-brand-white text-brand-dark antialiased">
        {/* Auth must wrap Cart/Wishlist so they can check auth state */}
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              {/* Sticky top navigation */}
              <Navbar />

              {/* Slide-in cart drawer — rendered at root so it overlays any page */}
              <CartDrawer />

              {/* Page content */}
              <main>{children}</main>

              {/* Site footer */}
              <Footer />

              {/* Toast notifications — positioned top-right */}
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 3000,
                  style: {
                    background: "#1C1209",
                    color: "#FAFAF8",
                    fontFamily: "var(--font-dm-sans)",
                    fontSize: "14px",
                    borderRadius: "8px",
                  },
                  success: {
                    iconTheme: {
                      primary: "#C9A84C",
                      secondary: "#1C1209",
                    },
                  },
                }}
              />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
