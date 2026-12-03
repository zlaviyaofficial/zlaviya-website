# Zlaviya Store - Full Architecture Migration Guide & Documentation

This document serves as the comprehensive architectural guide, deployment manual, and verification checklist for the complete migration of **Zlaviya Store** (Next.js 15 e-commerce application).

---

## 1. Migration Summary

The platform has been migrated from a local SQLite + Prisma + custom HMAC auth architecture with REST API endpoints to a modern, production-grade cloud-native architecture:

| Architectural Concern | Legacy Implementation (Removed) | New Architecture (Implemented) |
|---|---|---|
| **Frontend Framework** | Next.js 15 App Router + React 19 + Tailwind CSS | Next.js 15.1 App Router + React 19 + Tailwind CSS (all visual UI/UX preserved) |
| **Backend Logic** | ~10 REST route handlers in `src/app/api/*` | 100% Next.js Server Actions (`"use server"`) in `src/actions/` |
| **Authentication** | Custom HMAC-SHA256 cookie + `bcryptjs` + SQLite User table | Supabase Auth via `@supabase/ssr` (Email + Password), session cookies, and route guards |
| **Database** | SQLite (`prisma/dev.db`) + Prisma ORM 6 | Supabase Postgres with strict Row Level Security (RLS) on all 14 tables |
| **Data Integrity & Orders** | Non-transactional REST endpoints trusting client prices | Atomic transactional Postgres RPC `place_order(...)` with server price lookups & sequence-based order numbers |
| **Media Pipeline** | Local `/public/uploads` filesystem writes + hardcoded Unsplash URLs | Cloudinary signed direct-to-cloud uploads via `ImageUploader` + automatic asset destruction |
| **Content Management** | Hardcoded marketing text, trust badges, and phone numbers | Dynamic `store_settings` and `site_content` tables with dedicated visual CMS (`/admin/content`) |

---

## 2. Directory Structure & Key Files

```
Zlaviyastore/
├── scripts/
│   ├── seed.ts                     # Database seed script using Supabase Admin API
│   └── migrate-from-sqlite.ts      # Python-assisted extraction & migration from SQLite dev.db
├── supabase/
│   └── migrations/
│       ├── 20261116000001_initial_schema.sql    # 4 Enums, 14 tables, triggers, sequences, RPCs
│       ├── 20261116000002_rls_policies.sql      # RLS enabled on all tables with granular policies
│       └── 20261116000003_rls_verification.sql  # Automated verification script for access control
├── src/
│   ├── actions/                    # Server Actions (zero REST endpoints)
│   │   ├── auth.ts                 # signIn, signUp, signOut, forgotPassword, resetPassword, updateProfile
│   │   ├── products.ts             # createProduct, updateProduct, deleteProduct, toggleProductActive
│   │   ├── categories.ts           # createCategory, updateCategory, deleteCategory
│   │   ├── brands.ts               # createBrand, updateBrand, deleteBrand
│   │   ├── banners.ts              # createBanner, updateBanner, deleteBanner
│   │   ├── orders.ts               # placeOrder (invokes place_order RPC), updateOrderStatus
│   │   ├── reviews.ts              # submitReview, moderateReview, deleteReview
│   │   ├── settings.ts             # updateStoreSettings
│   │   ├── content.ts              # updateSiteContent
│   │   ├── contact.ts              # submitContactMessage, markMessageRead
│   │   ├── faqs.ts                 # createFaq, deleteFaq
│   │   ├── media.ts                # getUploadSignature, deleteMediaAsset
│   │   └── users.ts                # updateUserRole (SUPER_ADMIN only)
│   ├── app/
│   │   ├── (admin)/admin/          # Protected Admin Area
│   │   │   ├── banners/            # Banner management (BannersClient.tsx)
│   │   │   ├── brands/             # Brand management (BrandsClient.tsx)
│   │   │   ├── categories/         # Category management + dynamic spec template (CategoriesTable.tsx)
│   │   │   ├── content/            # Site Content CMS (ContentEditorForm.tsx)
│   │   │   ├── messages/           # Customer contact messages (MessagesClient.tsx)
│   │   │   ├── orders/             # Order fulfillment & status updates (OrdersTable.tsx)
│   │   │   ├── products/           # Inventory & gallery management (ProductsTable.tsx)
│   │   │   ├── reviews/            # Review moderation (ReviewsTable.tsx)
│   │   │   ├── settings/           # Store & WhatsApp parameters (SettingsForm.tsx)
│   │   │   ├── users/              # RBAC user management (UsersClient.tsx)
│   │   │   ├── layout.tsx          # Staff guard via requireStaff()
│   │   │   ├── loading.tsx         # Admin loading skeleton
│   │   │   └── error.tsx           # Admin error boundary
│   │   ├── (store)/                # Storefront Area
│   │   │   ├── about/              # Dynamic story from site_content
│   │   │   ├── account/            # Customer profile & order history (AccountProfileForm.tsx)
│   │   │   ├── cart/               # Checkout calling placeOrder action & dynamic WhatsApp link
│   │   │   ├── categories/         # Category directory
│   │   │   ├── contact/            # Contact form with honeypot protection
│   │   │   ├── faq/                # Dynamic FAQs
│   │   │   ├── forgot-password/    # Password reset request
│   │   │   ├── login/              # Email/password login with Supabase
│   │   │   ├── privacy/            # Legal privacy policy from site_content
│   │   │   ├── product/[slug]/     # Dynamic product page, gallery & ReviewForm.tsx
│   │   │   ├── register/           # Registration with Supabase Auth
│   │   │   ├── reset-password/     # Password update handler
│   │   │   ├── shop/               # Product catalog with search, category, brand & sort filters
│   │   │   ├── terms/              # Terms of service from site_content
│   │   │   ├── warranty/           # Warranty policy from site_content
│   │   │   ├── wishlist/           # Customer wishlist
│   │   │   ├── layout.tsx          # Dynamic store layout injecting settings & categories
│   │   │   ├── loading.tsx         # Storefront loading spinner
│   │   │   ├── error.tsx           # Storefront error boundary
│   │   │   └── not-found.tsx       # 404 page
│   │   └── auth/callback/route.ts  # Only allowed route handler for Supabase auth exchange
│   ├── components/
│   │   ├── ImageUploader.tsx       # Direct-to-Cloudinary signed upload component
│   │   ├── FloatingWhatsApp.tsx    # Dynamic WhatsApp floating button
│   │   ├── Navbar.tsx              # Dynamic navbar with real store settings & auth state
│   │   ├── Footer.tsx              # Dynamic footer with legal links & dynamic categories
│   │   ├── ProductCard.tsx         # Real ratings from product_rating_stats view
│   │   ├── ProductDetailClient.tsx # Product details, Cloudinary images & WhatsApp quote link
│   │   └── admin/
│   │       ├── AdminHeader.tsx     # Admin header with authenticated user profile
│   │       ├── AdminSidebar.tsx    # RBAC-aware navigation
│   │       ├── CategoryForm.tsx    # Category form with ImageUploader & spec template
│   │       └── ProductForm.tsx     # Product form with ImageUploader & spec fields
│   ├── context/
│   │   └── SettingsContext.tsx     # SettingsProvider and useSettings hook
│   ├── lib/
│   │   ├── auth-guards.ts          # requireUser, requireStaff, requireAdmin, getOptionalUser
│   │   ├── cloudinary.ts           # Cloudinary SDK config & asset deletion
│   │   ├── config.ts               # Centralized typed configuration constants
│   │   ├── data/                   # Plain async data fetchers for Server Components
│   │   │   ├── banners.ts          # getAllBanners, getActiveBanners, getHeroBanner, getPromoMiddleBanner
│   │   │   ├── brands.ts           # getBrands
│   │   │   ├── categories.ts       # getCategories, getCategoryById, getCategoryBySlug
│   │   │   ├── content.ts          # getSiteContent (cached with unstable_cache)
│   │   │   ├── orders.ts           # getAllOrders, getMyOrders, getOrderById, getAdminStats
│   │   │   ├── products.ts         # getProducts, getProductById, getProductBySlug, getFeaturedProducts
│   │   │   ├── reviews.ts          # getAllReviews, getProductReviews, getFaqs, getContactMessages, getUsersList
│   │   │   └── settings.ts         # getStoreSettings (cached with unstable_cache)
│   │   ├── supabase/
│   │   │   ├── admin.ts            # Service-role client with "server-only"
│   │   │   ├── client.ts           # Browser client with createBrowserClient
│   │   │   └── server.ts           # Server client with async cookies() for Next.js 15
│   │   ├── validation/             # Zod validation schemas
│   │   └── utils.ts                # formatPrice, slugify, cn helpers
│   └── middleware.ts               # Session refresh & route protection
├── .env.example                    # Template environment variables
├── .gitignore                      # Safe git ignore rules
└── next.config.mjs                 # Cloudinary remotePatterns configured
```

---

## 3. Database Architecture & RLS Security

### 3.1 Tables & Schema
- **`profiles`**: Tied 1:1 to `auth.users` on `ON DELETE CASCADE`. Stores `full_name`, `phone`, and `role` (`SUPER_ADMIN`, `ADMIN`, `CONTENT_MANAGER`, `CUSTOMER`). Managed automatically via `on_auth_user_created` trigger.
- **`categories`**: Supports hierarchical nesting with `parent_id`, display sorting, SEO metadata, and dynamic `spec_template` JSONB for category-specific technical attributes.
- **`brands`**: Manufacturers (Samsung, Dawlance, Haier, Gree, etc.) with logos and descriptions.
- **`products`**: Slug-based products with SKU, prices, inventory count, status, warranty, and `specifications` stored as structured JSONB.
- **`product_images`**: Stores Cloudinary `url` and `public_id`, with primary image designation and sort ordering.
- **`banners`**: Promotional graphics (`HERO`, `PROMO_MIDDLE`, `PROMO_BOTTOM`) with call-to-action buttons.
- **`orders` & `order_items`**: Guest and customer checkouts with address, shipping fee, discount, and product snapshots.
- **`reviews`**: One review per user per product, with 1-5 rating constraint and mandatory staff moderation (`is_approved`).
- **`store_settings`**: Key-value store for store contact, phone, WhatsApp numbers, currency, and fulfillment thresholds.
- **`site_content`**: Key-value JSONB store for homepage features, trust badges, about page, and legal policies.
- **`contact_messages`**: Visitor inquiries with read status and WhatsApp reply links.
- **`faqs`**: Frequently asked questions.
- **`activity_logs`**: Audit trail for staff administrative actions.

### 3.2 Functions & Stored Procedures
- `is_admin()` and `is_staff()`: `SECURITY DEFINER` functions reading `profiles.role` to prevent RLS recursion.
- `place_order(...)`: Atomic transactional RPC that:
  1. Validates real product prices and current stock levels from the database (client prices are never trusted).
  2. Decrements stock atomically.
  3. Reads `shipping_fee`, `free_shipping_threshold`, and `order_number_prefix` from `store_settings`.
  4. Generates an order number formatted from `order_number_seq` (e.g. `ST-1001`).
  5. Inserts the order and order items in one database transaction.

### 3.3 Row Level Security Policies
Every table has RLS enabled:
- **Public Read**: Active products, active categories, active brands, active banners, approved reviews, FAQs, store settings, and site content.
- **Customers**: Can read and edit their own profile (cannot change their own `role`), read their own orders and order items, and insert unapproved reviews as themselves.
- **Staff / Admins**: Full CRUD on catalog, banners, reviews moderation, settings, content, and orders.
- **Super Admins**: Exclusive permission to modify user roles.

---

## 4. Setup & Deployment Guide

### Step 1: Environment Variables
Create `.env.local` using the template in `.env.example`:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name

# Initial Admin Seeding Credentials
SEED_ADMIN_EMAIL=admin@yourdomain.com
SEED_ADMIN_PASSWORD=YourStrongPassword123!
```

### Step 2: Apply Supabase Migrations
Execute the SQL migrations in order in your Supabase project (either via the Supabase Dashboard SQL Editor or via Supabase CLI `supabase db push`):

1. `supabase/migrations/20261116000001_initial_schema.sql`
2. `supabase/migrations/20261116000002_rls_policies.sql`
3. (Optional) Run `supabase/migrations/20261116000003_rls_verification.sql` to verify RLS enforcement.

### Step 3: Seed Database
Populate initial categories, brands, products, store settings, site content, FAQs, and create your initial `SUPER_ADMIN` user:

```bash
npm run db:seed
```

*(Optional) If you have an existing SQLite `dev.db` you wish to migrate, run:*
```bash
npx tsx scripts/migrate-from-sqlite.ts
```

### Step 4: Configure Cloudinary
1. In Cloudinary Dashboard -> **Settings** -> **Upload**, ensure signed uploads are allowed.
2. The server action `getUploadSignature` in `src/actions/media.ts` generates secure SHA-1 signatures with 1-hour timestamps for direct uploads into folders `zlaviya/products`, `zlaviya/categories`, `zlaviya/brands`, and `zlaviya/banners`.

### Step 5: Build & Run
To test and verify the production build:

```bash
# Typecheck
npx tsc --noEmit

# Production Build
npm run build

# Start Production Server
npm start
```

---

## 5. Verification Checklist

- [x] **No REST routes**: `src/app/api/*` is completely deleted. Only `src/app/auth/callback/route.ts` exists for auth exchange.
- [x] **No Prisma or SQLite**: Prisma packages, `prisma/dev.db`, and `prisma/schema.prisma` are removed.
- [x] **No bcryptjs or custom HMAC auth**: Replaced by Supabase SSR auth with session management in `middleware.ts`.
- [x] **No hardcoded credentials**: No default passwords or sensitive credentials in source code.
- [x] **No hardcoded phone numbers or URLs**: WhatsApp numbers, phone numbers, and templates are dynamically loaded from `store_settings`.
- [x] **No hardcoded Unsplash images**: All placeholder fallbacks point to `/placeholder.png` and Cloudinary `remotePatterns`.
- [x] **Typecheck & Production Build**: `tsc --noEmit` and `npm run build` succeed with exit code 0.
