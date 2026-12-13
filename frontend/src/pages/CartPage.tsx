import { ShoppingBag01Icon } from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { ErrorState, StatePanel } from "@/components/ui/StatePanel";
import { CartLineItem } from "@/features/cart/CartLineItem";
import { FreeShippingMeter } from "@/features/cart/FreeShippingMeter";
import { SummaryRow } from "@/features/cart/SummaryRow";
import { useCartLines } from "@/features/cart/use-cart-lines";
import { RecentlyViewed } from "@/features/recently-viewed/RecentlyViewed";
import { getErrorMessage } from "@/lib/api";
import { plural } from "@/lib/format";
import { estimateShipping } from "@/lib/shipping";
import { useDocumentTitle } from "@/lib/use-document-title";

const CartSkeleton = () => (
  <LoadingRegion label="Loading your bag">
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        {[0, 1].map((key) => (
          <div key={key} className="flex gap-4 border-b border-rule pb-6">
            <Skeleton className="aspect-[13/15] w-24 sm:w-32" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-12" />
            </div>
          </div>
        ))}
      </div>
      <Skeleton className="h-64 lg:col-span-4" />
    </div>
  </LoadingRegion>
);

const CartPage = () => {
  useDocumentTitle("Bag");
  const { lines, subtotal, isPending, isError, error, refetch, isRefetching } = useCartLines();
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const shipping = estimateShipping(subtotal);

  return (
    <>
      <PageHeader
        title="Bag"
        caption={count ? plural(count, "item") : "Your bag"}
        className="border-b border-ink"
      />
      <div className="pt-8">
        {isPending && <CartSkeleton />}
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
            action={<ButtonLink to="/collection">Start shopping</ButtonLink>}
          >
            Pick a size on any product and it will wait here for you.
          </StatePanel>
        )}
        {lines.length > 0 && (
          <div className="grid gap-12 lg:grid-cols-12">
            <ul className="divide-y divide-rule lg:col-span-8">
              {lines.map((line) => (
                <CartLineItem key={line.key} line={line} size="full" />
              ))}
            </ul>
            <aside aria-label="Order summary" className="lg:col-span-4">
              <div className="space-y-6 border border-rule p-6 lg:sticky lg:top-32">
                <FreeShippingMeter subtotal={subtotal} />
                <dl className="space-y-3 border-t border-rule pt-5">
                  <SummaryRow label="Subtotal" amount={subtotal} />
                  <SummaryRow label="Shipping (estimate)" amount={shipping} zeroLabel="Free" />
                  <div className="border-t border-rule pt-3">
                    <SummaryRow label="Estimated total" amount={subtotal + shipping} emphasis />
                  </div>
                </dl>
                <p className="text-xs text-muted">Have a code? Apply it at checkout.</p>
                <ButtonLink to="/checkout" size="lg" className="w-full">
                  Continue to checkout
                </ButtonLink>
              </div>
            </aside>
          </div>
        )}
      </div>
      <RecentlyViewed className="pt-20" />
    </>
  );
};

export default CartPage;
