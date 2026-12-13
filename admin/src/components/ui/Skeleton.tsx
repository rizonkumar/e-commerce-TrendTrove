import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export const Skeleton = ({ className }: { className?: string }) => (
  <div aria-hidden className={cn("skeleton", className)} />
);

/** Announces a loading region once, and hides the placeholder shapes from assistive tech. */
export const LoadingRegion = ({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) => (
  <div role="status" aria-live="polite" aria-busy className={className}>
    <span className="sr-only">{label}</span>
    {children}
  </div>
);
