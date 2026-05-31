# CarNepal

Next.js 15 (App Router) + MongoDB + Mongoose + JWT auth, styled with Tailwind.
Implements the CarNepal Figma flow: auth, home, buy/rent listings & details, sell dashboard, compare.

## Prerequisites

- Node 18.18+ (recommended 20+)
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or set `MONGODB_URI`)

## Setup

```bash
cp .env.example .env.local   # adjust values if needed
npm install
npm run db:seed              # optional: load demo data
npm run dev
```

App runs on http://localhost:3000.

Seed creates two users (password: `password123`):
- aashish@example.com
- demo@example.com

## Stack

- Next.js 15 App Router (server components + server actions)
- Mongoose 8 (MongoDB ODM)
- JWT via `jose` in HttpOnly cookies
- bcryptjs for password hashing
- Tailwind v3 + lucide-react icons
- Zod for validation

## Routes

Pages
- `/` Home
- `/login` `/signup` Auth
- `/buy` `/buy/[id]` Buy listings + detail
- `/rent` `/rent/[id]` Rent listings + detail (with booking form)
- `/sell` (auth) My Listings dashboard
- `/sell/new` (auth) Create new listing
- `/compare` Compare two cars (`?a=<id>&b=<id>`)

API
- `POST /api/auth/logout`
- `GET  /api/auth/me`
- `GET  /api/cars` (filters: `type`, `brand`, `location`, `minPrice`, `maxPrice`, `featured`)
- `POST /api/cars` (auth) create listing
- `GET  /api/cars/[id]`
- `DELETE /api/cars/[id]` (owner only)
- `POST /api/bookings` (auth)

## Notes

- Drizzle was removed in favor of Mongoose per request.
- `src/middleware.ts` protects `/sell/*` routes.
- Mongoose connection is cached on `globalThis` so dev hot reload doesn't open new connections each time.
