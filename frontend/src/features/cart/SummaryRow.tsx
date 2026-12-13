import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";

interface SummaryRowProps {
  label: ReactNode;
  amount: number;
  /** Shown instead of ₹0, e.g. "Free". */
  zeroLabel?: string;
  negative?: boolean;
  emphasis?: boolean;
}

export const SummaryRow = ({ label, amount, zeroLabel, negative, emphasis }: SummaryRowProps) => (
  <div
    className={cn(
      "flex items-baseline justify-between gap-4",
      emphasis ? "text-base font-medium" : "text-sm",
    )}
  >
    <dt className={emphasis ? "" : "text-muted"}>{label}</dt>
    <dd className={cn("tabular font-mono", emphasis && "text-lg")}>
      {amount === 0 && zeroLabel ? zeroLabel : `${negative ? "−" : ""}${formatPrice(amount)}`}
    </dd>
  </div>
);
