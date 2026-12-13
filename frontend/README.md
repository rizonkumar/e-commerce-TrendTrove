# TrendTrove storefront

React 19 + TypeScript storefront for the TrendTrove API. For setup see the [root README](../README.MD); for the design system see [DESIGN.md](DESIGN.md).

```
src/
  app/          router, root layout, route errors, overlay store
  components/   ui/ primitives, product/ cards and grids, layout/ header and footer
  features/     one folder per domain: auth, cart, catalog, checkout, orders, reviews, search, theme, wishlist
  pages/        route components, lazy loaded
  lib/          api client, formatting, env, small hooks
  styles/       tokens and global CSS (Tailwind CSS 4)
```

Server state lives in TanStack Query. Client state (bag, wishlist, theme, session) lives in small persisted Zustand stores. Pure logic such as filters, cart lines and order normalising sits next to its feature and is unit tested with Vitest.
