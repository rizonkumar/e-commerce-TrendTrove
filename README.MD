# TrendTrove

A full stack clothing store: a React 19 + TypeScript storefront, an Express 5 + MongoDB API, and a small admin panel. You can browse a numbered catalogue, filter it, read and write reviews, keep a bag that follows you across devices, check out with server-priced totals and coupons, and follow or cancel an order on a status timeline.

It's a demo store: the orders, reviews and accounts are real, but nothing is shipped.

## What's inside

| Folder | What it is | Stack |
| --- | --- | --- |
| `frontend/` | The storefront | React 19, TypeScript, React Router 8, TanStack Query 5, Zustand, Tailwind CSS 4, Vite 8, Zod, React Hook Form, Hugeicons, Vitest |
| `backend/` | REST API | Node.js 22, Express 5, MongoDB with Mongoose 9, Zod, JWT, Helmet, rate limiting, Stripe, Razorpay, Cloudinary, `node --test` |
| `admin/` | Admin panel for products and order status | React 18, Vite, Tailwind CSS 3 |

## Features

**Shopping**
- A catalogue with permanent catalogue numbers.
- Search with ⌘K, `/` or Ctrl+K: combobox, arrow-key navigation.
- Filters by category, type, size and price, with facet counts, sorting, and state kept in the URL, so links are shareable.
- Product pages with a gallery, a size guide, reviews with a rating breakdown and verified-buyer badges, related pieces, and recently viewed.

**Bag and checkout**
- The bag updates optimistically and rolls back on failure. A guest bag merges into your account when you sign in.
- Shipping, coupons and totals are priced on the server (`/api/order/quote`). Order lines are snapshots, so old orders keep their names and prices.

**Payments and orders**
- Cash on delivery. Stripe Checkout and Razorpay appear automatically once their keys are set.
- Order timeline; cancel until the order ships.

**Experience**
- Light, dark and system themes, designed rather than inverted, with no flash on load.
- Skeleton loading states, error states with retry, recovery from stale chunks after a deploy, and a custom 404.
- Fully responsive. Native `<dialog>` overlays, keyboard support throughout, reduced-motion support.

**Security**
- Passwords hashed with bcrypt.
- Generic login errors and rate-limited auth endpoints.
- Zod validation on every request body.
- Ownership checks on orders and reviews.
- Helmet and a CORS allowlist.
- Admin access is gated by a role claim.

See [`frontend/DESIGN.md`](frontend/DESIGN.md) for the design system.

## Run it locally

You need Node.js 22.22 or newer and a MongoDB database (Atlas or a local `mongod`).

```bash
# 1. API
cd backend
cp .env.example .env        # set MONGODB_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run seed -- --demo      # 52 products, 5 demo shoppers and their reviews
npm run dev                 # http://localhost:8080

# 2. Storefront
cd ../frontend
cp .env.example .env.local  # VITE_BACKEND_URL=http://localhost:8080
npm install
npm run dev                 # http://localhost:5173

# 3. Admin (optional)
cd ../admin
echo "VITE_BACKEND_URL=http://localhost:8080" > .env
npm install
npm run dev
```

The seed command:
- is idempotent, because products get stable ids;
- stores images as `/static/products/*.png`, which the API serves itself;
- uploads the images instead when run as `npm run seed -- --cloudinary`, if Cloudinary keys are set.

With `--demo`, you can sign in as `shopper1@demo.trendtrove.dev` with the password `Demo@12345`. Try the coupons `WELCOME10`, `TROVE500` (on orders over ₹4,999) and `FREESHIP`.

## Scripts

| | Storefront (`frontend/`) | API (`backend/`) |
| --- | --- | --- |
| Develop | `npm run dev` | `npm run dev` |
| Test | `npm test` (Vitest) | `npm test` (`node --test`) |
| Lint / types | `npm run lint`, `npm run typecheck` | n/a |
| Build | `npm run build` | n/a |
| Format | `npm run format` | n/a |

## Deploying

Both `frontend/` and `backend/` deploy to Vercel as they are:
- The API exports a serverless handler and reuses its database connection between invocations.
- The storefront rewrites every path to `index.html`.

On the API, set these:
- `MONGODB_URL` and `JWT_SECRET`;
- `CLIENT_URL` and `CORS_ORIGINS`, set to the storefront's URL;
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`;
- optionally, the Cloudinary, Stripe and Razorpay keys.

## License

MIT
