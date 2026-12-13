import { InboxIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { FilterChips } from "@/components/ui/FilterChips";
import { SearchField } from "@/components/ui/SearchField";
import { Select } from "@/components/ui/Select";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/StatePanel";
import {
  countByStatus,
  DEFAULT_ORDER_SORT,
  filterOrders,
  type OrderSortKey,
  type StatusFilter,
} from "@/features/orders/filter";
import { OrderCards, OrdersTable } from "@/features/orders/OrdersTable";
import { OrderSheet } from "@/features/orders/OrderSheet";
import { useOrders } from "@/features/orders/queries";
import { isOrderStatus } from "@/features/orders/status";
import { ORDER_STATUSES } from "@/features/orders/types";
import { getErrorMessage } from "@/lib/api";
import { plural } from "@/lib/format";
import type { Sort } from "@/lib/sort";
import { useDocumentTitle } from "@/lib/use-document-title";

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  ...ORDER_STATUSES.map((status) => ({ value: status, label: status })),
];

const SORT_OPTIONS = [
  { value: "date:desc", label: "Newest first" },
  { value: "date:asc", label: "Oldest first" },
  { value: "total:desc", label: "Highest total" },
  { value: "total:asc", label: "Lowest total" },
  { value: "customer:asc", label: "Customer A–Z" },
  { value: "customer:desc", label: "Customer Z–A" },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];

const toSortValue = (sort: Sort<OrderSortKey>) => `${sort.key}:${sort.direction}`;
const fromSortValue = (value: SortValue): Sort<OrderSortKey> => {
  const [key, direction] = value.split(":") as [OrderSortKey, "asc" | "desc"];
  return { key, direction };
};

const OrdersSkeleton = () => (
  <LoadingRegion label="Loading orders">
    <div className="divide-y divide-rule border-y border-rule">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="flex items-center gap-4 py-4 lg:gap-8 lg:px-4">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="hidden h-4 w-24 lg:block" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="hidden h-4 w-20 lg:block" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="hidden h-4 w-28 lg:block" />
        </div>
      ))}
    </div>
  </LoadingRegion>
);

const OrdersPage = () => {
  useDocumentTitle("Orders");
  const orders = useOrders();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState(DEFAULT_ORDER_SORT);

  const statusParam = params.get("status") ?? "";
  const status: StatusFilter = isOrderStatus(statusParam) ? statusParam : "all";
  const openId = params.get("order");

  const setParam = (key: string, value: string | null) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );

  const all = useMemo(() => orders.data ?? [], [orders.data]);
  const visible = useMemo(
    () => filterOrders(all, { search, status, sort }),
    [all, search, status, sort],
  );
  const counts = useMemo(() => countByStatus(all, search), [all, search]);
  const openOrder = openId ? all.find((order) => order.id === openId) : undefined;

  const clearFilters = () => {
    setSearch("");
    setParam("status", null);
  };

  const list = () => {
    if (orders.isPending) return <OrdersSkeleton />;
    if (orders.isError)
      return (
        <ErrorState
          message={getErrorMessage(orders.error)}
          onRetry={() => void orders.refetch()}
          retrying={orders.isFetching}
        />
      );
    if (all.length === 0)
      return (
        <EmptyState icon={InboxIcon} title="No orders yet">
          Orders placed on the storefront appear here.
        </EmptyState>
      );
    if (visible.length === 0)
      return (
        <EmptyState
          icon={Search01Icon}
          title="No matching orders"
          action={
            <Button variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        >
          Nothing matches {search ? `“${search}”` : "this filter"}
          {status !== "all" ? ` in ${status}` : ""}.
        </EmptyState>
      );
    const open = (order: { id: string }) => setParam("order", order.id);
    return (
      <>
        <p className="sr-only" role="status">
          {plural(visible.length, "order")} shown
        </p>
        <div className="hidden lg:block">
          <OrdersTable orders={visible} onOpen={open} sort={sort} onSort={setSort} />
        </div>
        <div className="lg:hidden">
          <OrderCards orders={visible} onOpen={open} />
        </div>
      </>
    );
  };

  return (
    <div className="space-y-8">
      <PageHeader
        caption={orders.data ? plural(all.length, "order") : "Orders"}
        title="Orders"
        description="Search, filter and move orders through fulfilment."
      />

      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <SearchField
            label="Search orders"
            placeholder="Order number, customer name or email"
            value={search}
            onChange={setSearch}
            className="flex-1 sm:max-w-md"
          />
          <Select
            label="Sort orders"
            hideLabel
            prefix="Sort"
            options={SORT_OPTIONS}
            value={toSortValue(sort) as SortValue}
            onChange={(value) => setSort(fromSortValue(value))}
            className="sm:ml-auto sm:w-60 lg:hidden"
          />
        </div>
        <FilterChips
          label="Filter by status"
          options={STATUS_OPTIONS}
          value={status}
          counts={counts}
          onChange={(value) => setParam("status", value === "all" ? null : value)}
        />
      </div>

      {list()}

      <OrderSheet order={openOrder} onClose={() => setParam("order", null)} />
    </div>
  );
};

export default OrdersPage;
