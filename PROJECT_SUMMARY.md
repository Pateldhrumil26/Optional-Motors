# Optional Motors — Feature-Wise Project Summary

**Workspace:** `d:\projects\optional motors`  
**Stack:** Express 5 + TypeScript + Mongoose (`backend/`, port `4000`) & React 19 + Vite + Tailwind v4 + TanStack Router + Zustand (`frontend/`, port `5174`)  
**Database:** MongoDB (`mongodb://127.0.0.1:27017/optional-motors`)

---

## 1. Storefront & Product Discovery
- **Home Page (`/`):** Hero banner, featured products, category showcase, catalog section, about summary, verified driver reviews, FAQ accordion, newsletter subscription, and contact form (`frontend/src/features/home/`).
- **Products Catalog (`/products`):** Live product listing (`10` seeded automotive & motorcycle accessories with studio `.jpg` photos in `frontend/public/images/products/om-101.jpg`–`om-110.jpg`), category tabs (`All`, `Car Accessories`, `Interior Accessories`, `Exterior Accessories`, `Lighting`, `Car Electronics`), catalog filter dropdown, search bar, and price/featured sorting (`ProductsPageView.tsx`).
- **Curated Catalogs (`/catalog`):** Displays active catalogs from `masterrecords` (`CAT-2026: 2026 Performance & Styling Collection` and `CAT-MOTO-2026: 2026 Touring & Moto Essentials`) with cover images, vehicle compatibility, and assigned products (`CatalogPageView.tsx`). Supports `?code=` deep-linking from product detail pages.
- **Product Details (`/products/$productId`):** Multi-image gallery, stock badge, MRP/discount pricing, vehicle compatibility, catalog membership links, quantity selector, **Add to Cart**, and **Buy Now** (`ProductDetailsView.tsx`).
- **About Us (`/about`) & Contact (`/#contact`):** Brand story, showroom details, and contact inquiry submission persisted to MongoDB (`contactmessages`).
- **Header, Footer & Theme:** Responsive navbar (`Home`, `Products`, `Catalog`, `About Us`, `Contact`), light/dark theme toggle, cart drawer trigger, and full e-commerce footer (`Footer.tsx`) with category filters, account links, and Ahmedabad showroom location.

---

## 2. Authentication & Security
- **Stateless JWT Auth (`backend/src/modules/auth/`):** Access + refresh JWT tokens with `authenticate` middleware (`authenticate.middleware.ts`) and automatic token refresh (`frontend/src/services/api.ts`). No database `sessions` collection is used.
- **Registration & Email OTP (`/register`, `/verify-otp`, `/verify-email`):** 6-digit OTP verification (`otps` collection) with Gmail SMTP delivery (`mailer.ts`) and a non-production development OTP fallback (`devOtp`) when SMTP is unavailable (`RegisterForm.tsx`).
- **Login & Password Recovery (`/login`, `/forgot-password`, `/reset-password`):** Role-aware sign-in (customer & admin), OTP-based password reset, and show/hide password eye toggle built into `GlobalInput` (`GlobalInput.tsx`).
- **Purchase Auth Guard:** Buying products (**Buy Now** / **Proceed to Checkout**) requires sign-in on the frontend (redirects to `/login?redirect=/checkout`) and `POST /api/v1/orders` + `POST /api/v1/orders/:id/verify-payment` enforce `authenticate` on the backend (`order.route.ts`).

---

## 3. Cart, Checkout & Razorpay Payments
- **Cart Drawer & Full Cart Page (`/cart`):** Slide-over `CartDrawer` and dedicated `CartPageView` with quantity controls, free-shipping progress bar (`₹2,999` threshold), and totals calculation.
- **Delivery & Location Validation (`/checkout` & `CheckoutModal`):** Collects and validates Customer Full Name, 10-digit Mobile Number, Email, House/Street Address, City, State, and 6-digit PIN Code (`CheckoutPageView.tsx`, `CheckoutModal.tsx`, `order.validation.ts`), with saved-address auto-fill for logged-in users.
- **Payment Methods (`COD` & `RAZORPAY`):**
  - **Cash on Delivery (`COD`):** Confirms order immediately.
  - **Razorpay (`RAZORPAY`):** Creates a gateway order via `https://api.razorpay.com/v1/orders`, opens Razorpay Checkout (`razorpay.ts`), verifies the HMAC SHA-256 signature on `POST /api/v1/orders/:id/verify-payment`, and provides a retry page at `/payment/$orderId` (`PaymentPageView.tsx`).

---

## 4. Customer Account Portal (`/account/*`)
- **My Profile (`/account`, `/account/profile`):** Update name/phone, view verification status, and resend verification (`MyProfile.tsx`).
- **My Orders (`/account/orders`, `/account/orders/$orderId`):** Order list with status/payment badges and a clean full-width Order Detail view (`OrderDetailView.tsx`) showing delivery address, payment summary, ordered items, order cancellation, and status timeline.
- **Saved Addresses (`/account/addresses`):** Create, edit, delete, and set default shipping addresses (`addresses` collection, `AddressManagement.tsx`).
- **Change Password (`/account/change-password`):** Authenticated password update (`ChangePasswordForm.tsx`).

---

## 5. Admin ERP Portal (`/admin/*`)
- **Protected Admin Shell (`AdminLayout.tsx`):** Role-gated (`admin` / `roleCode === 1`) dashboard with collapsible mobile drawer and global responsive themed tables/scrollbars.
- **Dashboard (`/admin/dashboard`):** Revenue, order, customer, and catalog KPIs and charts (`AdminDashboard.tsx`).
- **Customer Management (`/admin/users`):** Search, filter by status, sort, inspect customer order history, and block/unblock accounts (`CustomerManagement.tsx`).
- **Order Management (`/admin/orders`):** Filter orders by status/payment, inspect details, and update order lifecycle statuses (`OrderManagement.tsx`).
- **Product & Master Management (`/admin/products`, `/admin/master/*`):**
  - Full CRUD for **Products** (`ProductManagement.tsx`, `GenericMasterManager.tsx`).
  - **Category Master** (`/admin/master/categories`), **Catalog Master** (`/admin/master/catalogs`, `CatalogMasterManager.tsx` with cover image & product assignment), and **Vehicle Type Master** (`/admin/master/vehicle-types`).
- **Admin Settings (`/admin/settings`):** Store and admin configuration (`AdminSettings.tsx`).

---

## 6. MongoDB Collections (`optional-motors`)
| Collection | Purpose |
| :--- | :--- |
| `users` | Customer and admin accounts |
| `products` | Storefront product catalog (`om-101`–`om-110`) |
| `orders` | Customer orders, items, Razorpay details & status history |
| `addresses` | Customer saved delivery addresses |
| `masterrecords` | Categories (`categories`), Catalogs (`catalogs`), Vehicle Types (`vehicle-types`) |
| `reviews` | Verified driver reviews |
| `otps` | Registration and password-reset OTP codes |
| `contactmessages` | Contact form inquiries |
| `newslettersubscribers` | Newsletter email subscriptions |

---

## 7. Local Development & Seeders
- **Auto-Starting Backend Proxy:** Running `npm run dev` in `frontend/` starts Vite on `http://localhost:5174` and automatically spawns `npm run dev` in `backend/` on port `4000` if port `4000` is not already listening (`frontend/vite.config.ts`).
- **Database Seeding (`cd backend && npm run seed`):** Seeds the default admin (`admin@gmail.com` / `123456`), 10 products, 3 reviews, 5 categories, 2 catalogs, and 4 vehicle types.
