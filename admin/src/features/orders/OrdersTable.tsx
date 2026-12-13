import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/Icon";
import { SortableTH, Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { formatDate, formatPrice } from "@/lib/format";
import { toggleSort, type Sort } from "@/lib/sort";
import type { OrderSortKey } from "./filter";
import { PaymentLabel } from "./PaymentLabel";
import { StatusBadge } from "./StatusBadge";
import type { Order } from "./types";

interface OrderListProps {
  orders: Order[];
  onOpen: (order: Order) => void;
}

interface OrdersTableProps extends OrderListProps {
  sort: Sort<OrderSortKey>;
  onSort: (sort: Sort<OrderSortKey>) => void;
}

/**
 * Desktop list. The whole row opens the order; the order number is the real button,
 * so keyboard and screen-reader users get the same action.
 */
export const OrdersTable = ({ orders, onOpen, sort, onSort }: OrdersTableProps) => {
  const sortable = (key: OrderSortKey, initial: "asc" | "desc") => ({
    direction: sort.key === key ? sort.direction : undefined,
    onSort: () => onSort(toggleSort(sort, key, initial)),
  });
  return (
    <Table aria-label="Orders">
      <THead>
        <tr>
          <TH>Order</TH>
          <SortableTH {...sortable("date", "desc")}>Date</SortableTH>
          <SortableTH {...sortable("customer", "asc")}>Customer</SortableTH>
          <TH className="text-right">Items</TH>
          <SortableTH {...sortable("total", "desc")} align="right" className="text-right">
            Total
          </SortableTH>
          <TH>Payment</TH>
          <TH>Status</TH>
          <TH>
            <span className="sr-only">Open</span>
          </TH>
        </tr>
      </THead>
      <TBody>
        {orders.map((order) => (
          <TR key={order.id} interactive onClick={() => onOpen(order)}>
            <TD>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onOpen(order);
                }}
                className="caption rounded-xs text-ink hover:underline"
                aria-label={`Open order ${order.number}`}
              >
                {order.number}
              </button>
            </TD>
            <TD className="tabular whitespace-nowrap text-muted">{formatDate(order.date)}</TD>
            <TD className="max-w-56">
              <p className="truncate">{order.customer.name}</p>
              {order.customer.email && (
                <p className="truncate text-xs text-muted">{order.customer.email}</p>
              )}
            </TD>
            <TD className="tabular text-right font-mono">{order.itemCount}</TD>
            <TD className="tabular text-right font-mono whitespace-nowrap">
              {formatPrice(order.amount)}
            </TD>
            <TD className="whitespace-nowrap">
              <PaymentLabel order={order} />
            </TD>
            <TD>
              <StatusBadge status={order.status} />
            </TD>
            <TD className="w-10 text-muted">
              <Icon icon={ArrowRight01Icon} size={16} />
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
};

/** Phone and tablet list: one card per order, the card itself is the button. */
export const OrderCards = ({ orders, onOpen }: OrderListProps) => (
  <ul className="divide-y divide-rule border-y border-rule">
    {orders.map((order) => (
      <li key={order.id}>
        <button
          type="button"
          onClick={() => onOpen(order)}
          aria-label={`Open order ${order.number}, ${order.customer.name}`}
          className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1.5 py-4 text-left transition-colors hover:bg-surface sm:px-2"
        >
          <span className="flex min-w-0 items-baseline gap-3">
            <span className="caption shrink-0">{order.number}</span>
            <span className="caption truncate text-muted">{formatDate(order.date)}</span>
          </span>
          <span className="tabular text-right font-mono text-sm">{formatPrice(order.amount)}</span>
          <span className="truncate text-sm font-medium">{order.customer.name}</span>
          <span className="caption text-right text-muted">
            {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
          </span>
          <StatusBadge status={order.status} />
          <span className="justify-self-end">
            <PaymentLabel order={order} />
          </span>
        </button>
      </li>
    ))}
  </ul>
);
