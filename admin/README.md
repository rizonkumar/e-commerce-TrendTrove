# TrendTrove Admin

The back office for the TrendTrove store: overview KPIs, order fulfilment and catalogue management. It shares the storefront's editorial design system (`../frontend/DESIGN.md`).

## Stack

Vite 8, React 19, TypeScript (strict), Tailwind CSS 4, React Router 8 (lazy data routes), TanStack Query 5, Zustand, Zod with react-hook-form, sonner, and Hugeicons. Every control is custom-styled: selects are ARIA comboboxes, and checkboxes, switches and file pickers are visually hidden native inputs under custom visuals. Confirmations and sheets use native `<dialog>`.

## Run

```bash
cp .env.example .env.local   # VITE_BACKEND_URL=http://localhost:8080
npm install
npm run dev                  # http://localhost:5175
```

Sign in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` configured on the API.

## Scripts

| Script              | What it does                                   |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Dev server on port 5175                        |
| `npm run build`     | Type-check, then production build              |
| `npm run lint`      | ESLint (typescript-eslint strict)              |
| `npm run typecheck` | `tsc -b`                                       |
| `npm test`          | Vitest: pure order, KPI, filter and form logic |
| `npm run format`    | Prettier with the Tailwind plugin              |

## Layout

```
src/
  app/            router, root layout, route error boundary
  components/ui   Select, Switch, ChoiceChips, ImageDrop, Dialog, ConfirmDialog, Table, Tooltip, ...
  components/layout  shell, sidebar navigation, page headers
  features/
    auth/         admin session (persisted), bearer interceptor, sign-out on 401/403
    orders/       normalisation (v2 and legacy orders), status rules mirrored from the API, table, sheet
    products/     catalogue numbering, filters, Zod schema and multipart body, form, table
    overview/     KPI aggregation and overview panels
    theme/        light, dark or system, applied before first paint
  lib/            HTTP client, formatting, sorting helpers
  pages/          one lazy chunk per route
```
