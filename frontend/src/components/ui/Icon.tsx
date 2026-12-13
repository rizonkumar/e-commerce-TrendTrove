import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { cn } from "@/lib/cn";

interface IconProps {
  icon: IconSvgElement;
  size?: number;
  className?: string;
  /** Leave unset for decorative icons; set when the icon is the only content. */
  label?: string;
}

/** One icon set (Hugeicons stroke-rounded), one stroke weight across the store. */
export const Icon = ({ icon, size = 20, className, label }: IconProps) => (
  <HugeiconsIcon
    icon={icon}
    size={size}
    strokeWidth={1.5}
    className={cn("shrink-0", className)}
    aria-hidden={label ? undefined : true}
    aria-label={label}
    role={label ? "img" : undefined}
  />
);
