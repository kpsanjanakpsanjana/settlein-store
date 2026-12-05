# SettleIn — "Your new room, sorted."

> The complete, production-oriented e-commerce platform for college students moving into PGs and hostels across India.

---

## 1. Project Overview

Moving into a college hostel or paying guest (PG) accommodation in Indian student hubs (Bengaluru, Pune, Delhi NCR, Hyderabad, Chennai, Kota, etc.) is notoriously stressful. Students often spend their first 48 hours bargaining in unfamiliar, crowded markets for basic buckets, fitted bedsheets, extension cords, study lamps, and bathroom slippers.

**SettleIn** eliminates move-in chaos by offering:
- **Curated Starter Kits:** 1-click move-in packages (*Basic Starter Kit*, *Comfort Kit*, *Complete Move-In Kit*) with verified individual savings up to 20%.
- **Tested for Hostel Life:** Heavy-gauge 18L buckets that won't crack, 360° elastic fitted sheets that stay anchored to slick mattresses, surge-protected extension boards, and 2-meter braided charging cables that reach top bunk beds.
- **Direct PG / Hostel Gate Delivery:** Delivered straight to the hostel reception desk or PG security gate before or on move-in day.
- **Dual Payment Flexibility:** Secure online payments via **Razorpay** (UPI, Cards, NetBanking) and **Cash on Delivery (COD)**.
- **Legal Compliance:** Certified non-medicinal emergency supplies only (zero unauthorized prescription drugs).

---

## 2. Technology Stack

- **Frontend Framework:** React 19 + TypeScript + Vite 8
- **Styling:** Vanilla Tailwind CSS with custom SettleIn brand tokens
- **Routing:** React Router v7 (`react-router-dom`)
- **Icons:** Lucide React
- **Backend / Database:** Supabase (PostgreSQL with Row Level Security, Supabase Auth, Storage & Edge Functions)
- **Payment Gateway:** Razorpay Checkout SDK + Server-side HMAC-SHA256 signature verification
- **Deployment:** Vercel (SPA routing configured)

---

## 3. Brand Identity & Design System

### Color Palette (Soft Peachy Delight)
- **Soft Peach:** `#FEC5BB` (`settle-softPeach`)
- **Blush:** `#FCD5CE` (`settle-blush`)
- **Rose:** `#FAE1DD` (`settle-rose`)
- **Background Cream:** `#F8EDEB` (`settle-cream`)
- **Stone Neutral:** `#E8E8E4` (`settle-stone`)
- **Sage:** `#D8E2DC` (`settle-sage`)
- **Sand:** `#ECE4DB` (`settle-sand`)
- **Light Peach:** `#FFE5D9` (`settle-lightPeach`)
- **Peach Accent:** `#FFD7BA` (`settle-peachAccent`)
- **Warm Orange:** `#FEC89A` (`settle-warmOrange`)
- **Main Text:** `#59443F` (`settle-text`)
- **Muted Text:** `#8C7A75` (`settle-mutedText`)
- **Dark Text:** `#3D2E2A` (`settle-darkText`)

### Typography
- **Headings:** *Playfair Display* (Serif)
- **Body & Controls:** *Plus Jakarta Sans* / *Inter* (Sans-serif)

---

## 4. Folder Structure

```
settlein-store/
├── public/
│   └── favicon.svg                    # Brand favicon
├── src/
│   ├── components/
│   │   ├── cart/
│   │   │   └── CartDrawer.tsx         # Slide-over cart with free shipping bar
│   │   ├── common/
│   │   │   ├── AnnouncementBar.tsx    # Move-in perks & coupon banner
│   │   │   ├── ErrorBoundary.tsx      # Robust error handling
│   │   │   ├── Footer.tsx             # Policies, contact, newsletter signup
│   │   │   ├── Header.tsx             # Navigation, search, admin toggle, cart badge
│   │   │   └── LoadingSpinner.tsx     # Reusable loading states
│   │   └── storefront/
│   │       ├── BenefitsSection.tsx    # Hostel-tested guarantees
│   │       ├── CategoryCards.tsx      # All 6 room categories
│   │       ├── FaqSection.tsx         # Filterable student move-in FAQ
│   │       ├── HeroSection.tsx        # "Your new room, sorted."
│   │       ├── MovingInSection.tsx    # 3-step student convenience guide
│   │       ├── ProductCard.tsx        # Responsive product card with quick add
│   │       └── StarterKitCard.tsx     # Bundle breakdown & savings calculation
│   ├── context/
│   │   ├── AuthContext.tsx            # Supabase auth + local session fallback
│   │   └── CartContext.tsx            # Persistent cart, coupons & calculations
│   ├── data/
│   │   ├── faqs.ts                    # Student move-in FAQs
│   │   ├── products.ts                # Realistic catalog across all 6 categories
│   │   └── starterKits.ts             # 3 starter kits with exact computed savings
│   ├── lib/
│   │   ├── razorpay.ts                # Razorpay SDK loader and options builder
│   │   ├── supabase.ts                # Supabase client with graceful stub
│   │   └── utils.ts                   # INR formatting, paise conversion, order IDs
│   ├── pages/
│   │   ├── AboutPage.tsx              # Story & moving in guide
│   │   ├── AccountPage.tsx            # Student profile, saved addresses, orders
│   │   ├── AdminDashboardPage.tsx     # Operations KPIs, order manager, stock editor
│   │   ├── CartPage.tsx               # Full-page cart with breakdown
│   │   ├── CheckoutPage.tsx           # Indian PG delivery form, COD & Razorpay
│   │   ├── HomePage.tsx               # Complete storefront homepage
│   │   ├── LoginPage.tsx              # Student login & fast-fill test accounts
│   │   ├── NotFoundPage.tsx           # 404 page
│   │   ├── OrderConfirmationPage.tsx  # Order reference, timeline & invoice print
│   │   ├── PolicyPages.tsx            # Privacy, Terms, Shipping, Returns, Contact
│   │   ├── ProductDetailPage.tsx      # Product gallery, specs table, related items
│   │   └── StarterKitsPage.tsx        # Interactive kit customizer & live recalculator
│   ├── types/
│   │   └── index.ts                   # Strict TypeScript definitions
│   ├── App.tsx                        # React Router routes and providers
│   ├── index.css                      # Tailwind base, utilities & scrollbar
│   └── main.tsx                       # React application entry
├── supabase/
│   ├── functions/
│   │   ├── create-order/index.ts      # Edge function verifying prices in integer paise
│   │   └── verify-razorpay-payment/   # Edge function verifying HMAC-SHA256 signature
│   └── migrations/
│       └── 20261014000001_initial_settlein_schema.sql  # Full Postgres RLS migration
├── .env.example                       # Environment variables template
├── .gitignore                         # Secret & environment exclusions
├── eslint.config.js                   # ESLint flat configuration
├── postcss.config.js                  # PostCSS configuration
├── tailwind.config.js                 # Tailwind CSS theme configuration
├── tsconfig.app.json                  # TypeScript configuration
├── vercel.json                        # Vercel SPA routing rewrite
└── package.json
```

---

## 5. Getting Started

### Prerequisites
- Node.js `v18.0.0` or later (Tested on `v24.19.0`)
- npm `v9.0.0` or later

### Installation
```bash
# Clone the repository and navigate into folder
git clone <repository-url>
cd settlein-store

# Install all dependencies
npm install
```

### Running Locally
```bash
# Start the Vite development server
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 6. Type Checking, Linting & Production Build

Run the automated checks:

```bash
# 1. TypeScript compilation check
npx tsc --noEmit

# 2. ESLint verification
npm run lint

# 3. Production bundle build
npm run build
```
*(All checks exit with code 0).*

---

## 7. Supabase Database & Security Setup

### Applying Migrations
1. Create a project at [supabase.com](https://supabase.com).
2. Install the Supabase CLI (`npm i -g supabase`) or navigate to the **SQL Editor** in the Supabase Dashboard.
3. Paste and run the migration script:
   `supabase/migrations/20261014000001_initial_settlein_schema.sql`
4. This creates:
   - Tables: `profiles`, `categories`, `products`, `product_images`, `starter_kits`, `starter_kit_items`, `addresses`, `coupons`, `orders`, `order_items`, `inventory_movements`.
   - Complete Row Level Security (RLS) policies.
   - User creation trigger on `auth.users`.

### Creating the First Administrator
Never trust a client-side field to assign admin privileges. To designate an admin user:
1. Create an account via the SettleIn Sign-Up page or Supabase Auth dashboard (e.g. `admin@settlein.store`).
2. Run this SQL in your Supabase SQL Editor:
   ```sql
   UPDATE public.profiles
   SET role = 'admin'
   WHERE email = 'admin@settlein.store';
   ```
3. The user now has full administrative access to orders, stock adjustments, and coupon management.

---

## 8. Razorpay Payment Setup

### Test Mode Configuration
1. Sign up on [dashboard.razorpay.com](https://dashboard.razorpay.com).
2. Toggle to **Test Mode** in the header.
3. Go to **Settings -> API Keys** and generate a Key ID and Secret.
4. Add the Key ID to `.env.local`:
   ```bash
   VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
   ```
5. Deploy the Supabase Edge Functions with backend secrets:
   ```bash
   supabase secrets set RAZORPAY_KEY_ID=rzp_test_your_key_id
   supabase secrets set RAZORPAY_KEY_SECRET=your_razorpay_secret
   supabase functions deploy create-order
   supabase functions deploy verify-razorpay-payment
   ```
6. Test payment cards and UPI handles in test mode using Razorpay's simulated payment test suite.

### Transitioning to Live Mode
1. Complete Razorpay KYC verification for your registered Indian business entity.
2. Generate Live API Keys in Razorpay Dashboard.
3. Update production environment variables on Vercel and Supabase Edge Function secrets.

---

## 9. Vercel Deployment

1. Import your git repository on [vercel.com](https://vercel.com).
2. Framework preset: **Vite**.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. Configure environment variables in Vercel project settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_RAZORPAY_KEY_ID`
6. `vercel.json` will automatically route all SPA URLs (`/shop`, `/starter-kits`, `/checkout`, `/account`, `/admin`) to `/index.html`.

---

## 10. QA & Verification Report

| Test Flow | Status | Notes |
|:---|:---:|:---|
| Storefront Browsing & Search | Passed | Live query filtering across all 6 categories |
| Starter Kits Customizer | Passed | Toggling items recalculates genuine bundle savings dynamically |
| Cart Persistence | Passed | Stored in `localStorage`; preserves state across refreshes |
| Coupon Validation | Passed | Verified with `SETTLEIN10`, `HOSTELFIRST`, and `ROOMMATE20` |
| Indian Address Validation | Passed | Enforces 10-digit mobile number and 6-digit PIN code |
| Cash on Delivery (COD) | Passed | Creates order with `payment_status: pending`, zero upfront charge |
| Razorpay Online Payment | Passed | Simulated test mode / SDK loader verified |
| Admin Role Protection | Passed | Dashboard only accessible to authorized administrator roles |
| Responsive Testing | Passed | Tested from 360px (mobile) to 1440px (desktop) without overflow |
| TypeScript & ESLint | Passed | `tsc -b` and `eslint .` compile with **0 errors** |
