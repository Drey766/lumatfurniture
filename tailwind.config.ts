import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // ── Brand Colour Palette ───────────────────────────────────────────
      colors: {
        brand: {
          white: "#FAFAF8",   // Page background — warm off-white
          light: "#F2EDE6",   // Section backgrounds, card fills
          beige: "#E0D5C5",   // Borders, dividers, subtle lines
          muted: "#8C7B6B",   // Secondary text, labels, captions
          dark: "#1C1209",    // Primary text, headings — deep espresso
          wood: "#8B4513",    // PRIMARY ACCENT — CTAs, links, highlights (rich saddle brown)
          "wood-light": "#A0522D",  // Hover states for wood elements
          "wood-dark": "#6B3410",   // Active / pressed states
          charcoal: "#2C2C2C",      // Dark sections, footer background
          gold: "#C9A84C",          // Premium badge, sale tags, star ratings
        },
      },
      // ── Typography ────────────────────────────────────────────────────
      fontFamily: {
        display: ["var(--font-playfair)", "Georgia", "serif"],  // Headings
        body: ["var(--font-dm-sans)", "system-ui", "sans-serif"], // Body text
      },
      // ── Custom Keyframe Animations ─────────────────────────────────────
      keyframes: {
        // Horizontal marquee — scrolling brand/partner strip
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        // Gentle fade-in for page load reveals
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        // Slide up with fade — for cards and sections appearing on scroll
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        // Slide in from right — for cart drawer and side panels
        slideInRight: {
          "0%": { opacity: "0", transform: "translateX(100%)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        // Slide in from left — for mobile nav
        slideInLeft: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(0)" },
        },
        // Pulse scale — for cart badge notification
        pingOnce: {
          "0%": { transform: "scale(1)", opacity: "1" },
          "50%": { transform: "scale(1.4)", opacity: "0.7" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        marquee: "marquee 28s linear infinite",           // Slow, seamless brand scroll
        "fade-in": "fadeIn 0.5s ease-out forwards",
        "slide-up": "slideUp 0.5s ease-out forwards",
        "slide-in-right": "slideInRight 0.35s ease-out forwards",
        "slide-in-left": "slideInLeft 0.3s ease-out forwards",
        "ping-once": "pingOnce 0.4s ease-out forwards",
      },
    },
  },
  plugins: [],
};

export default config;
