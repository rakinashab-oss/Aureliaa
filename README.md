# Aureliaa — Curated Authentic Skincare & Beauty (Frontend)

> A boutique e-commerce frontend for **Aureliaa**, a Bangladesh-based store selling genuine, imported skincare and cosmetics directly sourced from brand-authorized distributors in the UK, US, and South Korea.

---

## ✦ Design Philosophy

- **Palette**: Warm off-white canvas (`#FAF8F5`), deep warm-charcoal typography (`#1E1D1B`), and a single muted dusty-rose accent (`#9E6D65`).
- **Typography**: Editorial serif headings (*Cormorant Garamond*) paired with a clear, readable sans body (*Plus Jakarta Sans*).
- **Aesthetic Direction**: High-end editorial beauty apothecary. Restrained transitions, no emojis in UI copy, no artificial gradients or glassmorphism, and honest, clinical product descriptions.
- **Bangladesh-Ready**: Native pricing in Bangladeshi Taka (**৳**), district-based shipping calculations (Dhaka vs. 63 other districts), free shipping progress bar at ৳3,000, and checkout payment options for **Cash on Delivery (COD)**, **bKash**, and **Nagad**.

---

## ✦ Tech Stack

- **React 19**
- **Vite 8**
- **Tailwind CSS v4** (via `@tailwindcss/vite`)
- **React Router 7**
- **Lucide React** (consistent line icon set)

---

## ✦ Folder Structure

```
Aureliaa/
├── public/
│   ├── favicon.svg              # Minimalist Aureliaa monogram favicon
│   └── images/                  # Drop real photos here (e.g. /images/products/...)
├── src/
│   ├── components/
│   │   ├── cart/
│   │   │   └── CartDrawer.jsx   # Slide-over shopping bag with threshold progress bar
│   │   ├── common/
│   │   │   └── ScrollToTop.jsx  # Automatic scroll reset on route changes
│   │   ├── layout/
│   │   │   ├── Navbar.jsx       # Announcement bar, wordmark, search overlay, bag count
│   │   │   └── Footer.jsx       # Guarantees, category sitemap, customer concierge desk
│   │   ├── product/
│   │   │   ├── ProductCard.jsx  # Image-first card, sale badge, quick add, hover
│   │   │   └── ProductGallery.jsx # Multi-image preview with active thumbnail strip
│   │   └── ui/
│   │       ├── Accordion.jsx    # Accessible collapsible disclosure
│   │       └── Badge.jsx        # Subtle tags (Authentic, Sale, Bestseller, New, Sold Out)
│   ├── context/
│   │   └── CartContext.jsx      # Global cart state, localStorage sync, free shipping logic
│   ├── data/
│   │   └── products.js          # 24 DEMO products across 6 categories (DEMO inventory)
│   ├── hooks/
│   │   └── useCart.js           # Re-usable hook to access CartContext
│   ├── pages/
│   │   ├── Home.jsx             # Editorial hero, categories, bestsellers, why Aureliaa, new arrivals
│   │   ├── Shop.jsx             # Filterable catalog (category, brand, skin type, price, stock, sort)
│   │   ├── ProductDetail.jsx    # Gallery, size selector, authentic guarantee, routine & ingredients
│   │   ├── Cart.jsx             # Dedicated shopping bag page
│   │   ├── Checkout.jsx         # BD delivery form, district selector, COD/bKash/Nagad radio
│   │   ├── OrderSuccess.jsx     # Order confirmation, tracking ref, delivery schedule
│   │   ├── About.jsx            # Sourcing story & batch code authenticity verification guide
│   │   ├── Contact.jsx          # Concierge hotline, Banani hub desk, query form, FAQs
│   │   └── NotFound.jsx         # Calm, minimal 404 page
│   ├── services/
│   │   ├── productService.js    # Async data abstraction (getProducts, getProductBySlug, etc.)
│   │   ├── cartService.js       # Local storage cart persistence abstraction
│   │   └── orderService.js      # Async order placement & lookup (simulates backend)
│   ├── utils/
│   │   └── productPlaceholder.js # Zero-dependency SVG silhouette generator for products
│   ├── App.jsx                  # Main router and global providers
│   ├── index.css                # Tailwind theme variables, font definitions, and base styles
│   └── main.jsx                 # React root mount
├── .env                         # Store configuration variables (ready for Firebase)
├── package.json
└── vite.config.js
```

---

## ✦ Getting Started & Run Steps

### Prerequisites
- Node.js (v18 or higher recommended)
- npm

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Local Development Server
```bash
npm run dev
```
Open your browser at the local URL printed in the terminal (typically `http://localhost:5173/`).

### 3. Production Build
```bash
npm run build
npm run preview
```

---

## ✦ Data & Service Layer Architecture

As per requirements, **components never import mock data directly**.

All data access is mediated through the `/src/services/` layer using async promises:
- `productService.getProducts(filters)` — Handles category, brand, skin type, price, in-stock, search, and sorting.
- `productService.getProductBySlug(slug)` — Fetches individual product details.
- `productService.getRelatedProducts(id, category)` — Returns contextual recommendations.
- `orderService.createOrder(payload)` — Simulates order creation and returns generated order ID (e.g. `AUR-261201-4912`).

### Ready for Firebase Integration
When you are ready to connect Firebase:
1. Install `firebase`: `npm install firebase`
2. Add your Firebase credentials to `.env` (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_PROJECT_ID`, etc.).
3. Update `/src/services/productService.js` to read from Firestore `collection(db, 'products')`.
4. Update `/src/services/orderService.js` to write to Firestore `collection(db, 'orders')`.
5. Update `/src/services/cartService.js` to sync with Firebase Auth UID.
No UI component will require refactoring because they already consume these exact async interfaces!

---

## ✦ Demo Products Included (24 Total)

Four products per category across 6 categories:
1. **Cleanser**: CeraVe Hydrating Cleanser, La Roche-Posay Effaclar Gel, Cetaphil Gentle Cleanser, COSRX Good Morning Gel.
2. **Serum**: The Ordinary Niacinamide 10% + Zinc 1%, Beauty of Joseon Glow Serum, The Ordinary Hyaluronic Acid 2% (Out of Stock), COSRX Snail 96 Mucin.
3. **Moisturizer**: CeraVe Moisturizing Cream, La Roche-Posay Cicaplast Baume B5+, Neutrogena Hydro Boost Water Gel, COSRX Birch Sap Lotion.
4. **Sunscreen**: Beauty of Joseon Relief Sun Rice + Probiotics, La Roche-Posay Anthelios UVMune 400, Neutrogena Ultra Sheer Dry-Touch, COSRX Aloe Soothing Sun Cream (Out of Stock).
5. **Makeup**: Maybelline Fit Me Matte Foundation, Maybelline Age Rewind Concealer, Maybelline Sky High Mascara, The Ordinary Silicone Primer.
6. **Hair & Body**: CeraVe SA Smoothing Cleanser, Cetaphil Moisturizing Body Lotion, The Ordinary Multi-Peptide Hair Serum, Neutrogena Rainbath Shower Gel.

Includes:
- **6 on special sale** with discount badges and original price strikethroughs
- **6 bestsellers**
- **6 new arrivals**
- **2 out of stock** items with disabled checkout states
- Multiple bottle/tube size variants (e.g., 236ml / 473ml)
- Honest descriptions without sensationalized medical claims
