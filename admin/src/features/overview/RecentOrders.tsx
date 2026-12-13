import { Link } from "react-router";
import { StatusBadge } from "@/features/orders/StatusBadge";
import type { Order } from "@/features/orders/types";
import { formatDate, formatPrice } from "@/lib/format";

export const RecentOrders = ({ orders }: { orders: Order[] }) => (
  <ul className="divide-y divide-rule border-y border-rule">
    {orders.map((order) => (
      <li key={order.id}>
        <Link
          to={`/orders?order=${order.id}`}
          className="group grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 py-3 transition-colors hover:bg-surface sm:px-2"
        >
          <span className="flex min-w-0 items-baseline gap-3">
            <span className="caption shrink-0 text-ink">{order.number}</span>
            <span className="truncate text-sm group-hover:underline">{order.customer.name}</span>
          </span>
          <span className="tabular text-right font-mono text-sm">{formatPrice(order.amount)}</span>
          <span className="caption text-muted">{formatDate(order.date)}</span>
          <StatusBadge status={order.status} className="justify-self-end" />
        </Link>
      </li>
    ))}
  </ul>
);
