# Lumat Furniture Kenya — Full Stack E-Commerce

A cfurniture e-commerce website built with Next.js 14, Supabase, M-Pesa Daraja, and WhatsApp Business Cloud API.

## Tech Stack

- **Framework:** Next.js 14 App Router
- **Styling:** Tailwind CSS with custom brand tokens
- **Database & Auth:** Supabase (PostgreSQL + Supabase Auth)
- **Payments:** M-Pesa Daraja API (STK Push)
- **Notifications:** WhatsApp Business Cloud API
- **Deployment:** Vercel

---

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Home (client component)
│   ├── shop/               # Shop + product detail
│   ├── blog/               # Blog list + post detail
│   ├── cart/               # Shopping cart
│   ├── wishlist/           # Saved items
│   ├── checkout/           # M-Pesa checkout
│   ├── contact/            # Contact + FAQ
│   ├── admin/              # Admin dashboard (protected)
│   └── api/                # API routes (server-side only)
├── components/             # Reusable UI components
├── context/                # React Context (Cart, Wishlist, Auth)
├── lib/                    # Supabase client, utilities
└── types/                  # TypeScript interfaces
```

---

## Features

- 385 real furniture products imported from scrape data
- 9 product categories with filtering, search, and sort
- M-Pesa Daraja STK Push payments
- WhatsApp order notifications to shop owner
- Admin dashboard with full product CRUD + image upload
- Order management with status updates
- Blog with 8 original articles
- Wishlist with localStorage persistence
- Cart with localStorage persistence
- Supabase Auth (email/password)
- RLS security on all tables
- Fully responsive — mobile-first design
- Delivery fee calculator by Kenya county
- Assembly service option (+KSh 500)
- WhatsApp enquiry button on every product

---