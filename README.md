# Saturn Light — Luxury Architectural & Decorative Lighting Storefront

Full-stack e-commerce storefront & ERP platform styled after the Prestige architectural lighting aesthetic:
- **`backend/`**: Express 5 + TypeScript + Mongoose + Zod modular API (`src/config`, `src/modules`, `src/routes`, `src/seeders`, `src/shared`)
- **`frontend/`**: React 19 + Vite + TypeScript + Tailwind CSS v4 + TanStack Router + Zustand (`src/app`, `src/components`, `src/features`, `src/services`, `src/store`, `src/types`, `src/utils`)

## Running Locally

### 1. Backend (`backend/`)
Ensure MongoDB is running:
```bash
cd backend
npm install
npm run seed
npm run dev
```
The server automatically migrates legacy records and seeds the 10 Saturn Light luminaires, 6 lighting categories, 5 lookbook catalogs, 5 space types, 10 legal pages, and 3 verified reviews on startup, listening on `http://localhost:4000/api/v1`.

### 2. Frontend (`frontend/`)
```bash
cd frontend
npm install
npm run dev
```
The Vite dev server proxies `/api/v1` to `http://127.0.0.1:4000`.
