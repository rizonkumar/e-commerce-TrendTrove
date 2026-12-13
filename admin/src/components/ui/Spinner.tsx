import { cn } from "@/lib/cn";

export const Spinner = ({ className }: { className?: string }) => (
  <span
    aria-hidden
    className={cn(
      "inline-block size-4 animate-spin rounded-full border-[1.5px] border-current border-r-transparent",
      className,
    )}
  />
);
