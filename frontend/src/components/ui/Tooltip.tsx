import { cn } from "@/lib/cn";

interface TooltipProps {
  label: string;
  /** Pin to the trigger's right edge for controls at the edge of the screen. */
  align?: "center" | "end";
}

/**
 * Visual hint for icon-only controls. Place it inside a `group/tip` trigger
 * that already has an accessible name: the tip is decorative (aria-hidden).
 * It shows on hover-capable pointers and on keyboard focus.
 */
export const Tooltip = ({ label, align = "center" }: TooltipProps) => (
  <span
    aria-hidden
    className={cn(
      "caption pointer-events-none absolute top-full z-40 mt-1.5 hidden rounded-xs bg-ink px-2 py-1 whitespace-nowrap text-paper opacity-0 transition-opacity duration-150",
      "group-hover/tip:block group-hover/tip:opacity-100 group-hover/tip:delay-300 group-focus-visible/tip:block group-focus-visible/tip:opacity-100 group-aria-expanded/tip:hidden",
      align === "end" ? "right-0" : "left-1/2 -translate-x-1/2",
    )}
  >
    {label}
  </span>
);
