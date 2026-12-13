import { useEffect } from "react";
import { Outlet, ScrollRestoration, useLocation, useNavigation } from "react-router";
import { Toaster } from "sonner";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SessionSync } from "@/features/auth/SessionSync";
import { CartDrawer } from "@/features/cart/CartDrawer";
import { SearchDialog } from "@/features/search/SearchDialog";
import { useResolvedTheme } from "@/features/theme/use-resolved-theme";
import { useApplyTheme } from "@/features/theme/use-apply-theme";
import { useUiStore } from "./ui-store";

/** A thin bar while a lazy route module loads. */
const RouteProgress = () => {
  const navigation = useNavigation();
  if (navigation.state === "idle") return null;
  return (
    <div
      role="progressbar"
      aria-label="Loading page"
      className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left animate-[grow_1.2s_var(--ease-out)_forwards] bg-accent"
    />
  );
};

export const RootLayout = () => {
  useApplyTheme();
  const theme = useResolvedTheme();
  const location = useLocation();
  const close = useUiStore((state) => state.close);

  // Close any overlay when the page changes
  useEffect(() => close(), [location.pathname, close]);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[70] bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <SessionSync />
      <RouteProgress />
      <SiteHeader />
      <main id="main" className="mx-auto min-h-[60vh] max-w-screen-2xl px-4 sm:px-6 lg:px-10">
        <Outlet />
      </main>
      <SiteFooter />
      <CartDrawer />
      <SearchDialog />
      <MobileMenu />
      <Toaster
        theme={theme}
        position="bottom-center"
        toastOptions={{
          classNames: {
            toast: "!rounded-xs !border-rule !bg-paper !text-ink !font-sans",
            description: "!text-muted",
          },
        }}
      />
      <ScrollRestoration />
    </>
  );
};
