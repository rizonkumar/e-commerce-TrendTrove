import { formatCount, formatPrice, plural } from "@/lib/format";
import type { Kpis } from "./kpis";

interface Tile {
  label: string;
  value: string;
  note: string;
}

const tiles = (kpis: Kpis): Tile[] => [
  {
    label: "Revenue",
    value: formatPrice(kpis.revenue),
    note: kpis.cancelled ? `Excludes ${plural(kpis.cancelled, "cancelled order")}` : "All orders",
  },
  {
    label: "Orders",
    value: formatCount(kpis.orders),
    note: `${formatCount(kpis.orders - kpis.cancelled)} active or delivered`,
  },
  {
    label: "Average order",
    value: formatPrice(kpis.averageOrderValue),
    note: "Revenue per order, excluding cancelled",
  },
  {
    label: "Needs action",
    value: formatCount(kpis.openOrders),
    note: kpis.openOrders ? "Not yet delivered or cancelled" : "Every order is settled",
  },
];

/** Four headline figures. A definition list, so each value is read with its label. */
export const KpiRow = ({ kpis }: { kpis: Kpis }) => (
  <dl className="grid grid-cols-1 gap-px border border-rule bg-rule xs:grid-cols-2 lg:grid-cols-4">
    {tiles(kpis).map((tile, index) => (
      <div key={tile.label} className="flex flex-col gap-3 bg-paper p-5">
        <dt className="caption flex items-center gap-2 text-muted">
          {index === 3 && kpis.openOrders > 0 && <span className="mark" aria-hidden />}
          {tile.label}
        </dt>
        <dd className="display tabular text-2xl leading-none">{tile.value}</dd>
        <dd className="text-xs text-muted">{tile.note}</dd>
      </div>
    ))}
  </dl>
);
