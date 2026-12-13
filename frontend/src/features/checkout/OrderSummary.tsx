import { Tag01Icon } from "@hugeicons/core-free-icons";
import { useState } from "react";
import { ProductImage } from "@/components/product/ProductImage";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Price } from "@/components/ui/Price";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { SummaryRow } from "../cart/SummaryRow";
import type { Quote } from "../orders/api";

interface CouponFieldProps {
  applied: string;
  error: string | null;
  onApply: (code: string) => void;
  loading: boolean;
}

const CouponField = ({ applied, error, onApply, loading }: CouponFieldProps) => {
  const [code, setCode] = useState(applied);
  const apply = () => {
    if (code.trim()) onApply(code.trim().toUpperCase());
  };
  // Not a <form>: the summary sits inside the checkout form, and forms cannot nest.
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <label className="relative flex-1">
          <span className="sr-only">Discount code</span>
          <Icon
            icon={Tag01Icon}
            size={16}
            className="absolute top-1/2 left-3 -translate-y-1/2 text-muted"
          />
          <input
            value={code}
            onChange={(event) => setCode(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault(); // Enter here applies the code, not the order
              apply();
            }}
            placeholder="Discount code"
            autoCapitalize="characters"
            aria-invalid={Boolean(error) || undefined}
            className="h-11 w-full rounded-xs border border-rule bg-paper pr-3 pl-9 font-mono text-sm uppercase placeholder:font-sans placeholder:normal-case hover:border-muted focus-visible:border-ink aria-invalid:border-danger"
          />
        </label>
        <Button
          type="button"
          variant="secondary"
          loading={loading}
          disabled={!code.trim()}
          onClick={apply}
        >
          Apply
        </Button>
      </div>
      {error && (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      )}
      {applied && !error && (
        <p className="flex items-center justify-between text-xs text-success" role="status">
          <span>{applied} applied</span>
          <button
            type="button"
            className="link-underline text-muted"
            onClick={() => {
              setCode("");
              onApply("");
            }}
          >
            Remove
          </button>
        </p>
      )}
    </div>
  );
};

interface OrderSummaryProps {
  quote: Quote | undefined;
  loading: boolean;
  coupon: string;
  onCoupon: (code: string) => void;
}

export const OrderSummary = ({ quote, loading, coupon, onCoupon }: OrderSummaryProps) => {
  if (!quote) {
    return (
      <LoadingRegion label="Calculating your total">
        <div className="space-y-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </LoadingRegion>
    );
  }

  return (
    <div className="space-y-6">
      <ul className="divide-y divide-rule">
        {quote.items.map((item) => (
          <li key={`${item.productId}:${item.size}`} className="flex items-center gap-4 py-3">
            <div className="relative w-14 shrink-0">
              <ProductImage src={item.image} alt="" />
              <span className="caption tabular absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-ink text-[10px] tracking-normal text-paper">
                {item.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">{item.name}</p>
              <p className="caption text-muted">Size {item.size}</p>
            </div>
            <Price amount={item.price * item.quantity} className="text-sm" />
          </li>
        ))}
      </ul>
      <CouponField
        applied={coupon}
        error={quote.couponError}
        onApply={onCoupon}
        loading={loading}
      />
      <dl className="space-y-3 border-t border-rule pt-5" aria-busy={loading}>
        <SummaryRow label="Subtotal" amount={quote.subtotal} />
        {quote.discount > 0 && (
          <SummaryRow label={`Discount · ${quote.coupon?.code}`} amount={quote.discount} negative />
        )}
        <SummaryRow label="Shipping" amount={quote.shipping} zeroLabel="Free" />
        <div className="border-t border-ink pt-3">
          <SummaryRow label="Total" amount={quote.total} emphasis />
        </div>
      </dl>
    </div>
  );
};
