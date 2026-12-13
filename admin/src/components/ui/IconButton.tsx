import type { IconSvgElement } from "@hugeicons/react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";
import { Tooltip, type TooltipAlign, type TooltipSide } from "./Tooltip";

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  icon: IconSvgElement;
  /** Accessible name, also shown as the tooltip. */
  label: string;
  size?: number;
  tone?: "default" | "danger";
  tooltipSide?: TooltipSide;
  tooltipAlign?: TooltipAlign;
  /** Classes for the positioned wrapper, e.g. to place the button absolutely. */
  wrapperClassName?: string;
}

export const IconButton = ({
  icon,
  label,
  size = 20,
  tone = "default",
  tooltipSide,
  tooltipAlign,
  wrapperClassName,
  className,
  type = "button",
  ...props
}: IconButtonProps) => (
  <Tooltip label={label} side={tooltipSide} align={tooltipAlign} className={wrapperClassName}>
    <button
      type={type}
      aria-label={label}
      className={cn(
        "relative inline-flex size-10 items-center justify-center rounded-xs transition-[background-color,color,transform] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-45",
        tone === "danger"
          ? "text-muted hover:bg-danger/10 hover:text-danger active:bg-danger/15"
          : "text-ink hover:bg-surface-2 active:bg-rule",
        className,
      )}
      {...props}
    >
      <Icon icon={icon} size={size} />
    </button>
  </Tooltip>
);
