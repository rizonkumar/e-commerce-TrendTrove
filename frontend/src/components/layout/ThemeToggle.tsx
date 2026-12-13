import { ComputerIcon, Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { useThemeStore, type ThemeMode } from "@/features/theme/store";
import { useResolvedTheme } from "@/features/theme/use-resolved-theme";
import { cn } from "@/lib/cn";
import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";

/** Header control: flips between light and dark. */
export const ThemeToggle = () => {
  const setMode = useThemeStore((state) => state.setMode);
  const dark = useResolvedTheme() === "dark";
  return (
    <IconButton
      icon={dark ? Sun03Icon : Moon02Icon}
      label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setMode(dark ? "light" : "dark")}
    />
  );
};

const OPTIONS: { mode: ThemeMode; label: string; icon: typeof Sun03Icon }[] = [
  { mode: "light", label: "Light", icon: Sun03Icon },
  { mode: "dark", label: "Dark", icon: Moon02Icon },
  { mode: "system", label: "System", icon: ComputerIcon },
];

/** Footer control: light, dark or follow the system. */
export const ThemeSwitch = () => {
  const { mode, setMode } = useThemeStore();
  return (
    <div role="radiogroup" aria-label="Theme" className="inline-flex border border-rule">
      {OPTIONS.map((option) => (
        <button
          key={option.mode}
          type="button"
          role="radio"
          aria-checked={mode === option.mode}
          onClick={() => setMode(option.mode)}
          className={cn(
            "inline-flex h-9 items-center gap-1.5 px-3 text-xs transition-colors",
            mode === option.mode ? "bg-ink text-paper" : "text-muted hover:text-ink",
          )}
        >
          <Icon icon={option.icon} size={14} />
          {option.label}
        </button>
      ))}
    </div>
  );
};
