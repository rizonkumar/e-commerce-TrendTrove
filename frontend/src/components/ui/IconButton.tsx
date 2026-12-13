import type { IconSvgElement } from "@hugeicons/react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";
import { Tooltip } from "./Tooltip";

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  icon: IconSvgElement;
  /** Accessible name; icon-only buttons must have one. */
  label: string;
  size?: number;
  badge?: number;
  tooltipAlign?: "center" | "end";
  /** Off for buttons whose purpose is already obvious, like a dialog's close. */
  tooltip?: boolean;
}

export const IconButton = ({
  icon,
  label,
  size = 20,
  badge,
  tooltip = true,
  tooltipAlign,
  className,
  type = "button",
  ...props
}: IconButtonProps) => (
  <button
    type={type}
    aria-label={badge ? `${label} (${badge})` : label}
    className={cn(
      "group/tip relative inline-flex size-10 items-center justify-center rounded-xs text-ink transition-colors duration-150 hover:bg-surface-2 active:bg-rule disabled:opacity-45",
      className,
    )}
    {...props}
  >
    <Icon icon={icon} size={size} />
    {tooltip && <Tooltip label={label} align={tooltipAlign} />}
    {Boolean(badge) && (
      <span className="caption tabular absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] leading-none tracking-normal text-accent-ink">
        {badge}
      </span>
    )}
  </button>
);
