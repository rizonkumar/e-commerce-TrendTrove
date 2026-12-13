import { Link } from "react-router";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/format";
import type { StatusShare } from "./kpis";

/**
 * Orders by status as horizontal bars. The count and share are text, so the chart
 * reads the same without the bars; each row links to the filtered order list.
 */
export const StatusBreakdown = ({ rows }: { rows: StatusShare[] }) => (
  <ul className="divide-y divide-rule border-y border-rule">
    {rows.map((row, index) => (
      <li key={row.status}>
        <Link
          to={`/orders?status=${encodeURIComponent(row.status)}`}
          className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-3 transition-colors hover:bg-surface sm:px-2"
        >
          <span className="truncate text-sm group-hover:underline">{row.status}</span>
          <span className="tabular font-mono text-sm">
            {formatCount(row.count)}
            <span className="ml-2 text-muted">{Math.round(row.share * 100)}%</span>
          </span>
          <span aria-hidden className="col-span-2 block h-1.5 bg-surface-2">
            <span
              className={cn(
                "bar-grow block h-full",
                row.status === "Cancelled"
                  ? "bg-muted"
                  : row.status === "Order Placed"
                    ? "bg-accent"
                    : "bg-ink",
              )}
              style={{ width: `${row.share * 100}%`, animationDelay: `${index * 50}ms` }}
            />
          </span>
        </Link>
      </li>
    ))}
  </ul>
);
