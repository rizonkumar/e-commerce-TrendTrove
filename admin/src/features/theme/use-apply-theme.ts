import { useEffect } from "react";
import { useThemeStore } from "./store";

const media = () => window.matchMedia("(prefers-color-scheme: dark)");

const apply = (dark: boolean) => {
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
};

/** Keep <html class="dark"> in step with the chosen mode and, for "system", the OS. */
export const useApplyTheme = () => {
  const mode = useThemeStore((state) => state.mode);

  useEffect(() => {
    if (mode !== "system") {
      apply(mode === "dark");
      return;
    }
    const query = media();
    apply(query.matches);
    const onChange = (event: MediaQueryListEvent) => apply(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [mode]);
};
