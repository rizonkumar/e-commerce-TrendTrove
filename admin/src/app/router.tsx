import type { ComponentType } from "react";
import { createBrowserRouter } from "react-router";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { RequireAuth } from "@/features/auth/RequireAuth";
import { RootLayout } from "./RootLayout";
import { RouteError } from "./RouteError";

// Each page is its own chunk, so signing in doesn't download the product form.
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default,
});

export const router = createBrowserRouter([
  {
    Component: RootLayout,
    ErrorBoundary: RouteError,
    // Lazy route modules resolve before first paint; render nothing rather than a flash.
    HydrateFallback: () => null,
    children: [
      { path: "sign-in", lazy: page(() => import("@/pages/SignInPage")) },
      {
        Component: RequireAuth,
        children: [
          {
            Component: AdminLayout,
            children: [
              { index: true, lazy: page(() => import("@/pages/OverviewPage")) },
              { path: "orders", lazy: page(() => import("@/pages/OrdersPage")) },
              { path: "products", lazy: page(() => import("@/pages/ProductsPage")) },
              { path: "products/new", lazy: page(() => import("@/pages/AddProductPage")) },
              { path: "*", lazy: page(() => import("@/pages/NotFoundPage")) },
            ],
          },
        ],
      },
    ],
  },
]);
