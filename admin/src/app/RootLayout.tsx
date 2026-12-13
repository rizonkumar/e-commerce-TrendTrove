import { Outlet, ScrollRestoration, useNavigation } from "react-router";
import { Toaster } from "sonner";
import { useApplyTheme } from "@/features/theme/use-apply-theme";
import { useResolvedTheme } from "@/features/theme/use-resolved-theme";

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
  return (
    <>
      <RouteProgress />
      <Outlet />
      <Toaster
        theme={theme}
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast: "!rounded-xs !border-rule !bg-paper !text-ink !font-sans",
            description: "!text-muted",
            actionButton: "!rounded-xs !bg-ink !text-paper",
          },
        }}
      />
      <ScrollRestoration />
    </>
  );
};
