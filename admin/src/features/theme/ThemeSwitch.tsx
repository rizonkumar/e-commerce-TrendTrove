import type { IconSvgElement } from "@hugeicons/react";
import { ComputerIcon, Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { useRef, type KeyboardEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { useThemeStore, type ThemeMode } from "./store";

const OPTIONS: { mode: ThemeMode; label: string; icon: IconSvgElement }[] = [
  { mode: "light", label: "Light", icon: Sun03Icon },
  { mode: "dark", label: "Dark", icon: Moon02Icon },
  { mode: "system", label: "System", icon: ComputerIcon },
];

/** Light, dark or follow the system: a radiogroup with arrow-key navigation. */
export const ThemeSwitch = ({ className }: { className?: string }) => {
  const { mode, setMode } = useThemeStore();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (index + step + OPTIONS.length) % OPTIONS.length;
    const option = OPTIONS[next];
    if (!option) return;
    setMode(option.mode);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className={cn("grid grid-cols-3 rounded-xs border border-rule p-0.5", className)}
    >
      {OPTIONS.map((option, index) => {
        const checked = mode === option.mode;
        return (
          <button
            key={option.mode}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            onClick={() => setMode(option.mode)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "inline-flex h-9 items-center justify-center gap-1.5 rounded-xs px-2 text-xs transition-colors duration-150",
              checked ? "bg-ink text-paper" : "text-muted hover:bg-surface-2 hover:text-ink",
            )}
          >
            <Icon icon={option.icon} size={14} />
            {option.label}
          </button>
        );
      })}
    </div>
  );
};
