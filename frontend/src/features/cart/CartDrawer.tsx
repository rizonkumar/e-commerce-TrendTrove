import { ShoppingBag01Icon } from "@hugeicons/core-free-icons";
import { useUiStore } from "@/app/ui-store";
import { ButtonLink } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Price } from "@/components/ui/Price";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState, StatePanel } from "@/components/ui/StatePanel";
import { getErrorMessage } from "@/lib/api";
import { plural } from "@/lib/format";
import { CartLineItem } from "./CartLineItem";
import { FreeShippingMeter } from "./FreeShippingMeter";
import { useCartLines } from "./use-cart-lines";

export const CartDrawer = () => {
  const { overlay, close } = useUiStore();
  const { lines, subtotal, isPending, isError, error, refetch, isRefetching } = useCartLines();
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const ready = !isPending && !isError && lines.length > 0;

  return (
    <Dialog
      open={overlay === "cart"}
      onClose={close}
      title={count ? `Bag (${count})` : "Bag"}
      variant="sheet"
      footer={
        ready && (
          <div className="space-y-4 p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm">Subtotal · {plural(count, "item")}</span>
              <Price amount={subtotal} className="text-lg" />
            </div>
            <p className="text-xs text-muted">Shipping and offers are applied at checkout.</p>
            <div className="grid grid-cols-2 gap-3">
              <ButtonLink to="/cart" variant="secondary" onClick={close}>
                View bag
              </ButtonLink>
              <ButtonLink to="/checkout" onClick={close}>
                Checkout
              </ButtonLink>
            </div>
          </div>
        )
      }
    >
      <div className="px-5">
        {isPending && (
          <div className="space-y-5 py-5" role="status" aria-label="Loading your bag">
            {[0, 1].map((key) => (
              <div key={key} className="flex gap-4">
                <Skeleton className="aspect-[13/15] w-20" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-12" />
                </div>
              </div>
            ))}
          </div>
        )}

        {isError && (
          <ErrorState
            message={getErrorMessage(error)}
            onRetry={() => void refetch()}
            retrying={isRefetching}
          />
        )}

        {!isPending && !isError && lines.length === 0 && (
          <StatePanel
            icon={ShoppingBag01Icon}
            title="Your bag is empty"
            className="border-t-0"
            action={
              <ButtonLink to="/collection" onClick={close}>
                Start shopping
              </ButtonLink>
            }
          >
            Pieces you add will wait here, even if you sign in later.
          </StatePanel>
        )}

        {ready && (
          <>
            <div className="pt-5 pb-1">
              <FreeShippingMeter subtotal={subtotal} />
            </div>
            <ul className="divide-y divide-rule">
              {lines.map((line) => (
                <CartLineItem key={line.key} line={line} onNavigate={close} />
              ))}
            </ul>
          </>
        )}
      </div>
    </Dialog>
  );
};
