import { cn } from "@/lib/cn";

export const Skeleton = ({ className }: { className?: string }) => (
  <div aria-hidden className={cn("skeleton", className)} />
);

/** Screen-reader announcement for a region that is loading. */
export const LoadingRegion = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div role="status" aria-live="polite" aria-busy>
    <span className="sr-only">{label}</span>
    {children}
  </div>
);
