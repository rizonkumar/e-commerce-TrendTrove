import { ArrowRight01Icon, InboxIcon } from "@hugeicons/core-free-icons";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionHeading } from "@/components/layout/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/StatePanel";
import { CatalogueSummary } from "@/features/overview/CatalogueSummary";
import { KpiRow } from "@/features/overview/KpiRow";
import { computeKpis, recentOrders, statusBreakdown, topProducts } from "@/features/overview/kpis";
import { RecentOrders } from "@/features/overview/RecentOrders";
import { StatusBreakdown } from "@/features/overview/StatusBreakdown";
import { TopProducts } from "@/features/overview/TopProducts";
import { useOrders } from "@/features/orders/queries";
import { useProducts } from "@/features/products/queries";
import { getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useDocumentTitle } from "@/lib/use-document-title";

const ListSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <div className="divide-y divide-rule border-y border-rule">
    {Array.from({ length: rows }, (_, index) => (
      <div key={index} className="flex items-center gap-4 py-3.5">
        <Skeleton className="h-4 flex-1" />
        <Skeleton className="h-4 w-20" />
      </div>
    ))}
  </div>
);

const OverviewSkeleton = () => (
  <LoadingRegion label="Loading the overview" className="space-y-12">
    <div className="grid grid-cols-1 gap-px border border-rule bg-rule xs:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="space-y-3 bg-paper p-5">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-3 w-36" />
        </div>
      ))}
    </div>
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <Skeleton className="h-5 w-40" />
        <ListSkeleton />
      </div>
      <div className="space-y-4 lg:col-span-5">
        <Skeleton className="h-5 w-40" />
        <ListSkeleton rows={6} />
      </div>
    </div>
  </LoadingRegion>
);

const ViewAll = ({ to, label }: { to: string; label: string }) => (
  <ButtonLink to={to} variant="ghost" size="sm" className="-mr-3">
    {label}
    <Icon icon={ArrowRight01Icon} size={16} />
  </ButtonLink>
);

const OverviewPage = () => {
  useDocumentTitle("Overview");
  const orders = useOrders();
  const products = useProducts();
  const [today] = useState(() => formatDate(Date.now()));

  const data = useMemo(() => {
    if (!orders.data) return null;
    const catalogue = new Map(
      (products.data ?? []).map((product) => [
        product._id,
        { name: product.name, image: product.image[0], price: product.price },
      ]),
    );
    return {
      kpis: computeKpis(orders.data),
      breakdown: statusBreakdown(orders.data),
      recent: recentOrders(orders.data, 6),
      top: topProducts(orders.data, 5, catalogue),
    };
  }, [orders.data, products.data]);

  const body = () => {
    if (orders.isPending) return <OverviewSkeleton />;
    if (orders.isError || !data)
      return (
        <ErrorState
          message={getErrorMessage(orders.error)}
          onRetry={() => void orders.refetch()}
          retrying={orders.isFetching}
        />
      );

    return (
      <div className="space-y-12">
        <section aria-label="Key figures">
          <KpiRow kpis={data.kpis} />
        </section>

        {orders.data.length === 0 ? (
          <EmptyState icon={InboxIcon} title="No orders yet">
            Orders placed on the storefront show up here with their status and totals.
          </EmptyState>
        ) : (
          <>
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
              <section aria-labelledby="recent-heading" className="min-w-0 lg:col-span-7">
                <SectionHeading
                  id="recent-heading"
                  caption="Latest first"
                  title="Recent orders"
                  action={<ViewAll to="/orders" label="All orders" />}
                />
                <RecentOrders orders={data.recent} />
              </section>
              <section aria-labelledby="status-heading" className="min-w-0 lg:col-span-5">
                <SectionHeading
                  id="status-heading"
                  caption="Share of all orders"
                  title="Orders by status"
                />
                <StatusBreakdown rows={data.breakdown} />
              </section>
            </div>

            <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
              <section aria-labelledby="top-heading" className="min-w-0 lg:col-span-7">
                <SectionHeading
                  id="top-heading"
                  caption="By units, excluding cancelled"
                  title="Top products"
                />
                {data.top.length ? (
                  <TopProducts products={data.top} />
                ) : (
                  <p className="border-y border-rule py-6 text-sm text-muted">No items sold yet.</p>
                )}
              </section>
              <section aria-labelledby="catalogue-heading" className="min-w-0 lg:col-span-5">
                <SectionHeading
                  id="catalogue-heading"
                  caption={products.data ? `${products.data.length} products` : "Catalogue"}
                  title="Catalogue"
                  action={<ViewAll to="/products" label="Products" />}
                />
                {products.data ? (
                  <CatalogueSummary products={products.data} />
                ) : products.isError ? (
                  <p role="alert" className="border-y border-rule py-6 text-sm text-danger">
                    {getErrorMessage(products.error)}
                  </p>
                ) : (
                  <ListSkeleton />
                )}
              </section>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-10">
      <PageHeader caption={`As of ${today}`} title="Overview" />
      {body()}
    </div>
  );
};

export default OverviewPage;
