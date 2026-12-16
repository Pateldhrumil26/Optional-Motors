# Optional Motors — Full-Stack Automotive E-Commerce

Built from [optional-motors-client-preview.html](file:///e:/projects/Madhav_Highstreet_HTML/optional-motors/optional-motors-client-preview.html) with:
- **`backend/`**: Express 5 + TypeScript + Mongoose + Zod modular API (`src/config`, `src/modules`, `src/routes`, `src/seeders`, `src/shared`)
- **`frontend/`**: React 19 + Vite + TypeScript + Tailwind CSS v4 + TanStack Router + Zustand (`src/app`, `src/components`, `src/features`, `src/services`, `src/store`, `src/types`, `src/utils`)

## Running Locally

### 1. Backend (`backend/`)
Ensure MongoDB is running (default `MONGO_URI=mongodb://127.0.0.1:27017/optional-motors` in `backend/.env`):
```bash
cd backend
npm install
npm run dev
```
The server automatically seeds the 8 default products and 3 verified driver reviews on startup if the collections are empty, and listens on `http://localhost:4000/api/v1`.

### 2. Frontend (`frontend/`)
```bash
cd frontend
npm install
npm run dev
```
The Vite dev server runs on `http://localhost:5173` and proxies `/api/v1` to `http://127.0.0.1:4000`.
