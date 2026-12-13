import { CheckmarkCircle02Icon, PackageSearchIcon } from "@hugeicons/core-free-icons";
import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { ErrorState, StatePanel } from "@/components/ui/StatePanel";
import { SummaryRow } from "@/features/cart/SummaryRow";
import { useProductMap } from "@/features/catalog/queries";
import { OrderItemRow } from "@/features/orders/OrderItemRow";
import { useCancelOrder, useOrder } from "@/features/orders/queries";
import { StatusBadge } from "@/features/orders/StatusBadge";
import { StatusTimeline } from "@/features/orders/StatusTimeline";
import { getErrorMessage, getStatus } from "@/lib/api";
import { formatDate, shortOrderId } from "@/lib/format";
import { useDocumentTitle } from "@/lib/use-document-title";

const PAYMENT_LABELS = {
  COD: "Cash on delivery",
  Stripe: "Card (Stripe)",
  Razorpay: "Razorpay",
} as const;

const DetailSkeleton = () => (
  <LoadingRegion label="Loading order">
    <div className="space-y-8 pt-10">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-16 w-full" />
      <div className="grid gap-10 lg:grid-cols-12">
        <Skeleton className="h-64 lg:col-span-7" />
        <Skeleton className="h-64 lg:col-span-5" />
      </div>
    </div>
  </LoadingRegion>
);

const OrderDetailPage = () => {
  const { orderId = "" } = useParams();
  const [params] = useSearchParams();
  const justPlaced = params.get("placed") === "1";
  const { data: order, isPending, isError, error, refetch, isRefetching } = useOrder(orderId);
  const cancel = useCancelOrder(orderId);
  const { map } = useProductMap();
  const [confirming, setConfirming] = useState(false);
  useDocumentTitle(order ? `Order ${shortOrderId(order.id)}` : "Order");

  if (isPending) return <DetailSkeleton />;
  if (isError) {
    if (getStatus(error) === 404) {
      return (
        <StatePanel
          icon={PackageSearchIcon}
          title="Order not found"
          className="mt-10"
          action={<ButtonLink to="/orders">All orders</ButtonLink>}
        >
          This order doesn't exist or belongs to another account.
        </StatePanel>
      );
    }
    return (
      <ErrorState
        className="mt-10"
        message={getErrorMessage(error)}
        onRetry={() => void refetch()}
        retrying={isRefetching}
      />
    );
  }

  const onCancel = () =>
    cancel.mutate(undefined, {
      onSuccess: (data) => {
        setConfirming(false);
        toast.success(data.message);
      },
      onError: (reason) => toast.error(getErrorMessage(reason)),
    });

  return (
    <>
      {justPlaced && order.status !== "Cancelled" && (
        <div role="status" className="mt-8 flex items-start gap-3 border border-ink p-5">
          <Icon icon={CheckmarkCircle02Icon} className="text-success" />
          <div>
            <p className="font-medium">Thank you, your order is placed</p>
            <p className="text-sm text-muted">
              You can follow its progress below, and cancel it until it ships.
            </p>
          </div>
        </div>
      )}
      <PageHeader
        title={`Order ${shortOrderId(order.id)}`}
        caption={
          <Link to="/orders" className="link-underline">
            ← All orders
          </Link>
        }
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <StatusBadge status={order.status} />
          <span className="caption text-muted">Placed {formatDate(order.date)}</span>
        </div>
      </PageHeader>

      <section className="border-y border-rule py-8">
        <StatusTimeline order={order} />
      </section>

      <div className="grid gap-12 pt-10 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <h2 className="caption mb-2 text-muted">Items</h2>
          <ul className="divide-y divide-rule border-t border-ink">
            {order.items.map((item) => (
              <OrderItemRow
                key={`${item.productId}:${item.size}`}
                item={item}
                product={map.get(item.productId)}
              />
            ))}
          </ul>
        </section>

        <aside className="space-y-8 lg:col-span-5">
          <section className="space-y-3 border-t border-ink pt-4">
            <h2 className="caption text-muted">Payment</h2>
            <dl className="space-y-3">
              <SummaryRow label="Subtotal" amount={order.subtotal} />
              {order.discount > 0 && (
                <SummaryRow
                  label={`Discount · ${order.couponCode ?? ""}`}
                  amount={order.discount}
                  negative
                />
              )}
              <SummaryRow label="Shipping" amount={order.shipping} zeroLabel="Free" />
              <div className="border-t border-rule pt-3">
                <SummaryRow label="Total" amount={order.amount} emphasis />
              </div>
            </dl>
            <p className="text-sm text-muted">
              {PAYMENT_LABELS[order.paymentMethod]} · {order.paid ? "Paid" : "Pay on delivery"}
            </p>
          </section>
          <section className="space-y-2 border-t border-ink pt-4">
            <h2 className="caption text-muted">Delivering to</h2>
            <address className="text-sm leading-relaxed not-italic">
              {order.address.name && (
                <span className="block font-medium">{order.address.name}</span>
              )}
              {order.address.lines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
              {order.address.phone && (
                <span className="block text-muted">{order.address.phone}</span>
              )}
            </address>
          </section>
          {order.cancellable && (
            <Button variant="secondary" onClick={() => setConfirming(true)}>
              Cancel order
            </Button>
          )}
        </aside>
      </div>

      <Dialog open={confirming} onClose={() => setConfirming(false)} title="Cancel this order?">
        <div className="space-y-6 p-5">
          <p className="text-sm text-muted">
            {order.paid
              ? "You'll be refunded to your original payment method."
              : "Nothing has been charged."}{" "}
            This can't be undone.
          </p>
          <div className="flex gap-3">
            <Button onClick={onCancel} loading={cancel.isPending}>
              Yes, cancel order
            </Button>
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              Keep order
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
};

export default OrderDetailPage;
