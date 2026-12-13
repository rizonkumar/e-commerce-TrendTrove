import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";

const tones: Record<BadgeTone, { text: string; dot: string }> = {
  neutral: { text: "text-ink", dot: "bg-muted" },
  accent: { text: "text-ink", dot: "bg-accent" },
  success: { text: "text-success", dot: "bg-current" },
  warning: { text: "text-ink", dot: "bg-warning" },
  danger: { text: "text-danger", dot: "border border-current bg-transparent" },
};

/** Mono caption with a square marker. The words carry the meaning; colour only reinforces. */
export const Badge = ({
  tone = "neutral",
  children,
  className,
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) => (
  <span
    className={cn(
      "caption inline-flex items-center gap-2 whitespace-nowrap",
      tones[tone].text,
      className,
    )}
  >
    <span aria-hidden className={cn("inline-block size-2 shrink-0", tones[tone].dot)} />
    {children}
  </span>
);
