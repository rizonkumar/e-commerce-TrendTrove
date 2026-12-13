import { isOpen } from "../orders/status";
import { ORDER_STATUSES, type Order, type OrderStatus } from "../orders/types";

export interface Kpis {
  /** Order value excluding cancelled orders. */
  revenue: number;
  orders: number;
  /** Revenue over orders that count towards it. */
  averageOrderValue: number;
  /** Orders that are neither delivered nor cancelled. */
  openOrders: number;
  cancelled: number;
}

export const computeKpis = (orders: readonly Order[]): Kpis => {
  const live = orders.filter((order) => order.status !== "Cancelled");
  const revenue = live.reduce((sum, order) => sum + order.amount, 0);
  return {
    revenue,
    orders: orders.length,
    averageOrderValue: live.length ? Math.round(revenue / live.length) : 0,
    openOrders: orders.filter((order) => isOpen(order.status)).length,
    cancelled: orders.length - live.length,
  };
};

export interface StatusShare {
  status: OrderStatus;
  count: number;
  /** 0–1 of all orders */
  share: number;
}

/** Every lifecycle status in order, with zero counts kept so the chart is stable. */
export const statusBreakdown = (orders: readonly Order[]): StatusShare[] =>
  ORDER_STATUSES.map((status) => {
    const count = orders.filter((order) => order.status === status).length;
    return { status, count, share: orders.length ? count / orders.length : 0 };
  });

export const recentOrders = (orders: readonly Order[], limit = 5) =>
  [...orders].sort((a, b) => b.date - a.date).slice(0, limit);

export interface TopProduct {
  productId: string;
  name?: string;
  image?: string;
  units: number;
  revenue: number;
}

/**
 * Best sellers by units across non-cancelled orders. Legacy items carry no snapshot,
 * so names and images fall back to the current catalogue when it is passed in.
 */
export const topProducts = (
  orders: readonly Order[],
  limit = 5,
  catalogue: ReadonlyMap<string, { name: string; image?: string; price: number }> = new Map(),
): TopProduct[] => {
  const totals = new Map<string, TopProduct>();
  for (const order of orders) {
    if (order.status === "Cancelled") continue;
    for (const item of order.items) {
      const known = catalogue.get(item.productId);
      const entry = totals.get(item.productId) ?? {
        productId: item.productId,
        name: item.name ?? known?.name,
        image: item.image ?? known?.image,
        units: 0,
        revenue: 0,
      };
      entry.units += item.quantity;
      entry.revenue += (item.price ?? known?.price ?? 0) * item.quantity;
      totals.set(item.productId, entry);
    }
  }
  return [...totals.values()]
    .sort((a, b) => b.units - a.units || b.revenue - a.revenue)
    .slice(0, limit);
};
