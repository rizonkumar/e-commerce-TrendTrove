import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";

export const Price = ({ amount, className }: { amount: number; className?: string }) => (
  <span className={cn("tabular font-mono tracking-tight", className)}>{formatPrice(amount)}</span>
);
