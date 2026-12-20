# Saturn Light — Feature-Wise Project Summary

**Workspace:** `d:\projects\staturn-live-main\staturn final`  
**Stack:** Express 5 + TypeScript + Mongoose (`backend/`, port `4000`) & React 19 + Vite + Tailwind v4 + TanStack Router + Zustand (`frontend/`, port `5174`)  
**Aesthetic:** Luxury Architectural Lighting Storefront (`Jost` typography, Prestige gallery layout, `#FFFFFF` / `#1C1C1C` / `#B07D2A` brass / `#E32C2B` sale red, sliding curtain button fills, scroll-reveal motion)

---

## 1. Storefront & Luminaire Discovery
- **Home Page (`/`):** Autoplay Ken Burns hero slideshow with progress indicators, `Shop By Category` portrait collection cards, `Explore Best Sellers` 4-column gallery, editorial lighting banner, filterable luminaire collection, `Why Choose Us` pillars, infinite scrolling marquee, heritage & studio facts grid, verified client/architect reviews, hairline FAQ accordion, atelier newsletter strip, and concierge contact desk (`frontend/src/features/home/`).
- **Lighting Collections (`/products`):** Live listing of `10` seeded architectural & decorative lighting products with 1:1 studio `.jpg` photography in `frontend/public/images/products/sl-101.jpg`–`sl-110.jpg`, category tabs (`All`, `Chandeliers`, `Pendant Lights`, `Wall Lights`, `Table & Floor Lamps`, `Architectural & Track`, `Outdoor Lights`), search bar, and price/featured sorting (`ProductsPageView.tsx`).
- **Curated Lighting Catalogues (`/catalog`):** Displays active lookbooks from `masterrecords` (`CAT-SL-CHANDELIER`, `CAT-SL-PENDANT`, `CAT-SL-ALABASTER`, `CAT-SL-ARCHITECTURAL`, `CAT-SL-OUTDOOR`) with cover galleries and recommended room spaces (`CatalogPageView.tsx`, `CatalogDetailView.tsx`).
- **Product Details (`/products/$productId`):** Square studio gallery with thumbnails, stock & `%OFF` badges, MRP/discount pricing, SKU, space application & photometric specs, quantity selector, **Add to Cart**, and **Buy It Now** (`ProductDetailsView.tsx`).
- **About Us (`/about`) & Contact (`/contact`, `/#contact`):** Saturn Light heritage story, lighting studio details, floating quick-contact widget (`FloatingContactWidget.tsx`), and inquiry submission persisted to MongoDB (`contactmessages`).
- **Announcement Bar, Header, Footer & Theme:** Rotating `#1C1C1C` / `#F2B861` announcement bar, sticky 3-zone Prestige navbar with hover `Collections` dropdown & instant search drawer (`Header.tsx`), `Browse All Lighting` 6-group top footer directory (`Footer.tsx`), and instant Light/Dark luxury theme toggle.

---

## 2. Authentication & Security
- **Stateless JWT Auth (`backend/src/modules/auth/`):** Access + refresh JWT tokens with `authenticate` middleware and automatic token refresh.
- **Registration & Email OTP (`/register`, `/verify-otp`, `/verify-email`):** 6-digit OTP verification (`otps` collection) with Saturn Light HTML email template (`mailer.ts`) and development OTP fallback (`devOtp`).
- **Login & Password Recovery (`/login`, `/forgot-password`, `/reset-password`):** Role-aware sign-in (customer & admin), OTP password reset, and purchase auth guard on checkout.

---

## 3. Cart, Checkout, Shiprocket & Razorpay Payments
- **Cart Drawer & Full Cart Page (`/cart`):** Slide-over `CartDrawer` and `CartPageView` with quantity controls, complimentary insured shipping progress bar (`₹2,999` threshold), and live discount offers.
- **Delivery, Shiprocket Serviceability & Checkout (`/checkout` & `CheckoutModal`):** Collects & validates shipping address and 6-digit PIN code with live courier rate checks, legal policy acceptance, **Cash on Delivery (`COD`)**, and **Razorpay (`RAZORPAY`)** HMAC SHA-256 verified online checkout.

---

## 4. Customer Account Portal (`/account/*`) & Admin ERP (`/admin/*`)
- **Customer Account (`/account/*`):** My Profile, My Orders with live tracking & cancellation, Saved Addresses, and Change Password.
- **Admin ERP (`/admin/*`):** Protected dashboard with KPIs & charts, Reports & PDF/Excel/CSV Analytics, Customer Management, Order & Shiprocket Shipment Management, Luminaire Product CRUD (`ProductManagement.tsx`), Category Master, Space Type Master, Catalog Lookbook Master, Discounts & Coupons, Shipment Charges, and Legal Pages CMS.
