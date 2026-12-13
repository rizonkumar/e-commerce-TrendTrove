import { useMemo, useState, type ReactNode } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { useProducts } from "@/features/products/queries";
import type { Product } from "@/features/products/types";
import { formatDateTime, formatPrice } from "@/lib/format";
import { OrderItems } from "./OrderItems";
import { PaymentLabel } from "./PaymentLabel";
import { StatusBadge } from "./StatusBadge";
import { StatusPicker } from "./StatusPicker";
import { StatusTimeline } from "./StatusTimeline";
import type { Order } from "./types";

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="space-y-3">
    <h3 className="caption text-muted">{title}</h3>
    {children}
  </section>
);

const Row = ({ label, value, strong }: { label: string; value: ReactNode; strong?: boolean }) => (
  <div className="flex items-baseline justify-between gap-4">
    <dt className={strong ? "font-medium" : "text-muted"}>{label}</dt>
    <dd className={strong ? "tabular font-mono font-medium" : "tabular font-mono"}>{value}</dd>
  </div>
);

const OrderDetail = ({ order }: { order: Order }) => {
  const products = useProducts();
  const catalogue = useMemo(
    () => new Map<string, Product>((products.data ?? []).map((product) => [product._id, product])),
    [products.data],
  );

  return (
    <div className="space-y-8 px-5 py-6 sm:px-6">
      <Section title="Status">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <StatusBadge status={order.status} />
          {order.rawStatus !== order.status && (
            <span className="caption text-muted">Stored as “{order.rawStatus}”</span>
          )}
        </div>
        <StatusPicker key={`${order.id}-${order.rawStatus}`} order={order} />
      </Section>

      <Section title={`Items · ${order.itemCount}`}>
        <OrderItems items={order.items} catalogue={catalogue} />
        <dl className="space-y-1.5 text-sm">
          <Row label="Subtotal" value={formatPrice(order.subtotal)} />
          {order.discount > 0 && (
            <Row
              label={order.couponCode ? `Discount (${order.couponCode})` : "Discount"}
              value={`−${formatPrice(order.discount)}`}
            />
          )}
          <Row label="Shipping" value={order.shipping ? formatPrice(order.shipping) : "Free"} />
          <div className="border-t border-rule pt-2">
            <Row label="Total" value={formatPrice(order.amount)} strong />
          </div>
        </dl>
      </Section>

      <div className="grid gap-8 sm:grid-cols-2">
        <Section title="Customer">
          <div className="space-y-0.5 text-sm">
            <p className="font-medium">{order.customer.name}</p>
            {order.customer.email && <p className="break-all text-muted">{order.customer.email}</p>}
            {order.address.phone && <p className="tabular text-muted">{order.address.phone}</p>}
          </div>
        </Section>
        <Section title="Deliver to">
          <address className="space-y-0.5 text-sm not-italic">
            {order.address.name && <p className="font-medium">{order.address.name}</p>}
            {order.address.lines.length ? (
              order.address.lines.map((line) => (
                <p key={line} className="text-muted">
                  {line}
                </p>
              ))
            ) : (
              <p className="text-muted">No address on file</p>
            )}
          </address>
        </Section>
        <Section title="Payment">
          <PaymentLabel order={order} long />
        </Section>
      </div>

      <Section title="History">
        <StatusTimeline order={order} />
      </Section>
    </div>
  );
};

/** Order detail in a side sheet, opened from the list. */
export const OrderSheet = ({
  order,
  onClose,
}: {
  order: Order | undefined;
  onClose: () => void;
}) => {
  // Keep the last order's heading while the sheet animates closed
  const [shown, setShown] = useState(order);
  if (order && order !== shown) setShown(order);
  return (
    <Dialog
      open={Boolean(order)}
      onClose={onClose}
      variant="sheet"
      caption={shown ? `Order ${shown.number} · ${formatDateTime(shown.date)}` : undefined}
      title={shown?.customer.name ?? "Order"}
    >
      {order && <OrderDetail order={order} />}
    </Dialog>
  );
};
