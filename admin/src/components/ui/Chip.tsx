import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected: boolean;
  count?: number;
}

/** A filter toggle with an optional count. Selection is shown by fill, never colour alone. */
export const Chip = ({
  selected,
  count,
  className,
  children,
  type = "button",
  ...props
}: ChipProps) => (
  <button
    type={type}
    aria-pressed={selected}
    className={cn(
      "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-xs border px-3 text-xs whitespace-nowrap transition-colors duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-45",
      selected
        ? "border-ink bg-ink font-medium text-paper"
        : "border-rule text-ink hover:border-ink",
      className,
    )}
    {...props}
  >
    {children}
    {count !== undefined && (
      <span className={cn("tabular font-mono", selected ? "text-paper/75" : "text-muted")}>
        {count}
      </span>
    )}
  </button>
);
