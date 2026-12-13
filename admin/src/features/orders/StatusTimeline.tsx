import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/format";
import type { Order } from "./types";

/** Every status change the order went through, oldest first; the latest carries the mark. */
export const StatusTimeline = ({ order }: { order: Order }) => (
  <ol aria-label="Status history" className="relative space-y-4 pl-6">
    <span aria-hidden className="absolute top-1.5 bottom-1.5 left-[3.5px] w-px bg-rule" />
    {order.history.map((entry, index) => {
      const latest = index === order.history.length - 1;
      return (
        <li
          key={`${entry.status}-${entry.at}`}
          className="relative"
          aria-current={latest ? "step" : undefined}
        >
          <span
            aria-hidden
            className={cn(
              "absolute top-1.5 -left-6 size-2",
              latest
                ? entry.status === "Cancelled"
                  ? "border border-danger bg-paper"
                  : "bg-accent"
                : "bg-ink",
            )}
          />
          <p className={cn("text-sm", latest && "font-medium")}>{entry.status}</p>
          <p className="caption text-muted">{formatDateTime(entry.at)}</p>
        </li>
      );
    })}
  </ol>
);
