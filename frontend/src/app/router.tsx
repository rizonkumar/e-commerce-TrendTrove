import { createBrowserRouter } from "react-router";
import { RequireAuth } from "@/features/auth/RequireAuth";
import { RootLayout } from "./RootLayout";
import { RouteError } from "./RouteError";

// Route modules are split so the home page doesn't ship checkout code.
const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({
  Component: (await load()).default,
});

export const router = createBrowserRouter([
  {
    Component: RootLayout,
    ErrorBoundary: RouteError,
    // Lazy route modules resolve before first paint; render nothing rather than a flash.
    HydrateFallback: () => null,
    children: [
      { index: true, lazy: page(() => import("@/pages/HomePage")) },
      { path: "collection", lazy: page(() => import("@/pages/CollectionPage")) },
      { path: "product/:productId", lazy: page(() => import("@/pages/ProductPage")) },
      { path: "cart", lazy: page(() => import("@/pages/CartPage")) },
      { path: "wishlist", lazy: page(() => import("@/pages/WishlistPage")) },
      { path: "login", lazy: page(() => import("@/pages/LoginPage")) },
      { path: "about", lazy: page(() => import("@/pages/AboutPage")) },
      { path: "contact", lazy: page(() => import("@/pages/ContactPage")) },
      {
        Component: RequireAuth,
        children: [
          { path: "checkout", lazy: page(() => import("@/pages/CheckoutPage")) },
          { path: "checkout/verify", lazy: page(() => import("@/pages/PaymentVerifyPage")) },
          { path: "orders", lazy: page(() => import("@/pages/OrdersPage")) },
          { path: "orders/:orderId", lazy: page(() => import("@/pages/OrderDetailPage")) },
        ],
      },
      { path: "*", lazy: page(() => import("@/pages/NotFoundPage")) },
    ],
  },
]);
