import { useSyncExternalStore } from "react";
import { useThemeStore } from "./store";

const QUERY = "(prefers-color-scheme: dark)";

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

const systemPrefersDark = () => window.matchMedia(QUERY).matches;

/** "light" or "dark": the theme actually showing, with "system" resolved. */
export const useResolvedTheme = () => {
  const mode = useThemeStore((state) => state.mode);
  const systemDark = useSyncExternalStore(subscribe, systemPrefersDark, () => false);
  if (mode === "system") return systemDark ? "dark" : "light";
  return mode;
};
