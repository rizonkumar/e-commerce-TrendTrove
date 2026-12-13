import { cn } from "@/lib/cn";

export type Variant = "primary" | "secondary" | "ghost" | "accent" | "danger";
export type Size = "sm" | "md" | "lg";

const base =
  "inline-flex select-none items-center justify-center gap-2 rounded-xs font-medium whitespace-nowrap transition-[background-color,color,border-color,transform] duration-150 ease-(--ease-out) active:translate-y-px disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-paper hover:bg-ink/85",
  accent: "bg-accent text-accent-ink hover:bg-accent/88",
  secondary: "border border-ink/80 text-ink hover:bg-ink hover:text-paper",
  ghost: "text-ink hover:bg-surface-2",
  // Destructive confirmations only: the one place a button takes a meaning colour
  danger: "bg-danger text-paper hover:bg-danger/88",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-base",
};

export const buttonClass = (variant: Variant = "primary", size: Size = "md", className?: string) =>
  cn(base, variants[variant], sizes[size], className);
