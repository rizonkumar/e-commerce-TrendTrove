import { formatPrice } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping";

/** How far the bag is from free shipping, as text and as a bar. */
export const FreeShippingMeter = ({ subtotal }: { subtotal: number }) => {
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(1, subtotal / FREE_SHIPPING_THRESHOLD);
  return (
    <div className="space-y-2">
      <p className="text-sm" aria-live="polite">
        {remaining > 0 ? (
          <>
            <span className="tabular font-mono">{formatPrice(remaining)}</span> away from free
            shipping
          </>
        ) : (
          <span className="inline-flex items-center gap-2">
            <span className="mark" aria-hidden /> Your order ships free
          </span>
        )}
      </p>
      <div className="h-0.5 w-full overflow-hidden bg-rule" aria-hidden>
        <div
          className="h-full origin-left bg-ink transition-transform duration-500 ease-(--ease-out)"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </div>
  );
};
