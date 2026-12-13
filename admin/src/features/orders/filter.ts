import { compareText, directed, normalizeQuery, type Sort } from "@/lib/sort";
import { ORDER_STATUSES, type Order, type OrderStatus } from "./types";

export type StatusFilter = "all" | OrderStatus;
export type OrderSortKey = "date" | "total" | "customer";

export interface OrderQuery {
  search: string;
  status: StatusFilter;
  sort: Sort<OrderSortKey>;
}

export const DEFAULT_ORDER_SORT: Sort<OrderSortKey> = { key: "date", direction: "desc" };

const matches = (order: Order, query: string) =>
  !query ||
  order.id.toLowerCase().includes(query) ||
  order.customer.name.toLowerCase().includes(query) ||
  (order.customer.email?.toLowerCase().includes(query) ?? false);

const comparators: Record<OrderSortKey, (a: Order, b: Order) => number> = {
  date: (a, b) => a.date - b.date,
  total: (a, b) => a.amount - b.amount || a.date - b.date,
  customer: (a, b) => compareText(a.customer.name, b.customer.name) || b.date - a.date,
};

/** Search by order id (with or without "#") or customer name/email, filter by status, sort. */
export const filterOrders = (orders: readonly Order[], { search, status, sort }: OrderQuery) => {
  const query = normalizeQuery(search);
  return orders
    .filter((order) => (status === "all" || order.status === status) && matches(order, query))
    .sort((a, b) => directed(comparators[sort.key](a, b), sort.direction));
};

/** How many orders each status chip would show, for the current search. */
export const countByStatus = (orders: readonly Order[], search = "") => {
  const query = normalizeQuery(search);
  const counts = Object.fromEntries([
    ["all", 0],
    ...ORDER_STATUSES.map((status) => [status, 0]),
  ]) as Record<StatusFilter, number>;
  for (const order of orders) {
    if (!matches(order, query)) continue;
    counts.all += 1;
    counts[order.status] += 1;
  }
  return counts;
};
