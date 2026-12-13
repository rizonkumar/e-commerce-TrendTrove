import { useEffect, useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type TooltipSide = "top" | "bottom" | "right";
export type TooltipAlign = "start" | "center" | "end";

interface TooltipProps {
  label: string;
  side?: TooltipSide;
  align?: TooltipAlign;
  children: ReactNode;
  className?: string;
}

const sides: Record<TooltipSide, string> = {
  top: "bottom-full pb-1.5",
  bottom: "top-full pt-1.5",
  right: "left-full top-1/2 -translate-y-1/2 pl-1.5",
};

const aligns: Record<TooltipAlign, string> = {
  start: "left-0",
  center: "left-1/2 -translate-x-1/2",
  end: "right-0",
};

/**
 * A styled tooltip in place of the native `title`. It opens on hover and on keyboard
 * focus, stays open while hovered, and Esc dismisses it (WCAG 1.4.13). It repeats the
 * trigger's accessible name, so it is hidden from assistive tech.
 */
export const Tooltip = ({
  label,
  side = "bottom",
  align = "center",
  children,
  className,
}: TooltipProps) => {
  const [open, setOpen] = useState(false);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <span
      className={cn("relative inline-flex", className)}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") setOpen(true);
      }}
      onPointerLeave={() => setOpen(false)}
      onFocus={(event) => {
        if (event.target.matches(":focus-visible")) setOpen(true);
      }}
      onBlur={() => setOpen(false)}
      onClick={() => setOpen(false)}
    >
      {children}
      {open && (
        <span
          id={id}
          aria-hidden
          className={cn("absolute z-50", sides[side], side !== "right" && aligns[align])}
        >
          <span className="pop-in block rounded-xs bg-ink px-2 py-1 text-2xs font-medium whitespace-nowrap text-paper">
            {label}
          </span>
        </span>
      )}
    </span>
  );
};
