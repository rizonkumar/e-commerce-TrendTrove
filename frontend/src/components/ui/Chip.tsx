import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected: boolean;
  /** "radio" when the chip is one choice of several inside a role="radiogroup". */
  kind?: "toggle" | "radio";
}

/** A toggle used for filters and sizes. Selection is shown by fill, never colour alone. */
export const Chip = ({
  selected,
  kind = "toggle",
  className,
  type = "button",
  ...props
}: ChipProps) => (
  <button
    type={type}
    {...(kind === "radio"
      ? { role: "radio", "aria-checked": selected }
      : { "aria-pressed": selected })}
    className={cn(
      "inline-flex h-10 min-w-11 items-center justify-center gap-2 rounded-xs border px-3.5 font-mono text-xs tracking-wide uppercase transition-colors duration-150",
      selected
        ? "border-ink bg-ink text-paper"
        : "border-rule text-ink hover:border-ink disabled:border-rule disabled:text-muted/50 disabled:line-through",
      className,
    )}
    {...props}
  />
);
