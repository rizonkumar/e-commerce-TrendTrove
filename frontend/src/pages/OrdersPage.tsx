import { cn } from "@/lib/cn";
import { ArrowRight01Icon, PackageIcon } from "@hugeicons/core-free-icons";
import { Link } from "react-router";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProductImage } from "@/components/product/ProductImage";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Price } from "@/components/ui/Price";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { ErrorState, StatePanel } from "@/components/ui/StatePanel";
import { useProductMap } from "@/features/catalog/queries";
import { useMyOrders } from "@/features/orders/queries";
import { StatusBadge } from "@/features/orders/StatusBadge";
import { getErrorMessage } from "@/lib/api";
import { formatDate, plural, shortOrderId } from "@/lib/format";
import { useDocumentTitle } from "@/lib/use-document-title";

const OrdersSkeleton = () => (
  <LoadingRegion label="Loading your orders">
    <div className="divide-y divide-rule">
      {[0, 1, 2].map((key) => (
        <div key={key} className="flex items-center gap-6 py-6">
          <Skeleton className="aspect-[13/15] w-16" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </div>
  </LoadingRegion>
);

const OrdersPage = () => {
  useDocumentTitle("Orders");
  const { data: orders, isPending, isError, error, refetch, isRefetching } = useMyOrders();
  const { map } = useProductMap();

  return (
    <>
      <PageHeader
        title="Orders"
        caption={orders ? plural(orders.length, "order") : "Your account"}
        className="border-b border-ink"
      />
      {isPending && <OrdersSkeleton />}
      {isError && (
        <ErrorState
          message={getErrorMessage(error)}
          onRetry={() => void refetch()}
          retrying={isRefetching}
        />
      )}
      {orders?.length === 0 && (
        <StatePanel
          icon={PackageIcon}
          title="No orders yet"
          className="border-t-0"
          action={<ButtonLink to="/collection">Start shopping</ButtonLink>}
        >
          When you place an order, you can track it here.
        </StatePanel>
      )}
      {orders && orders.length > 0 && (
        <ul className="divide-y divide-rule">
          {orders.map((order) => {
            const preview = order.items.slice(0, 3);
            return (
              <li key={order.id}>
                <Link
                  to={`/orders/${order.id}`}
                  className="group grid grid-cols-[3.5rem_1fr_auto] items-center gap-4 py-6 sm:grid-cols-[8.5rem_1fr_auto_auto] sm:gap-8"
                >
                  <div className="flex -space-x-4">
                    {preview.map((item, index) => (
                      <div
                        key={`${item.productId}:${item.size}`}
                        className={cn("w-14 border-2 border-paper", index > 0 && "hidden sm:block")}
                      >
                        <ProductImage
                          src={item.image ?? map.get(item.productId)?.image[0]}
                          alt=""
                        />
                      </div>
                    ))}
                  </div>
                  <div className="space-y-1.5">
                    <p className="caption text-muted">
                      {shortOrderId(order.id)} · {formatDate(order.date)}
                    </p>
                    <p className="text-sm">
                      {plural(order.itemCount, "item")} ·{" "}
                      {order.paymentMethod === "COD" ? "Cash on delivery" : order.paymentMethod}
                    </p>
                    <StatusBadge status={order.status} />
                  </div>
                  <Price amount={order.amount} />
                  <Icon
                    icon={ArrowRight01Icon}
                    className="hidden text-muted transition-transform group-hover:translate-x-1 sm:block"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
};

export default OrdersPage;
