import { CancelCircleIcon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/format";
import { ORDER_STEPS, type Order } from "./types";

/** Delivery progress. Done steps are filled, the current one carries the red mark. */
export const StatusTimeline = ({ order }: { order: Order }) => {
  const reached = new Map(order.history.map((entry) => [entry.status, entry.at]));
  const cancelled = order.status === "Cancelled";
  const currentIndex = ORDER_STEPS.indexOf(order.status as (typeof ORDER_STEPS)[number]);

  if (cancelled) {
    const at = reached.get("Cancelled");
    return (
      <div className="flex items-start gap-3 border border-rule p-4">
        <Icon icon={CancelCircleIcon} className="text-danger" />
        <div>
          <p className="font-medium">Cancelled</p>
          <p className="text-sm text-muted">
            {at ? `Cancelled on ${formatDateTime(at)}. ` : ""}
            {order.paid ? "Your refund is on its way." : "You haven't been charged."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <ol className="grid gap-0 sm:grid-cols-5" aria-label="Order progress">
      {ORDER_STEPS.map((step, index) => {
        const done = index <= currentIndex;
        const current = index === currentIndex;
        const at = reached.get(step);
        return (
          <li
            key={step}
            aria-current={current ? "step" : undefined}
            className="relative flex gap-3 pb-6 sm:flex-col sm:gap-3 sm:pr-4 sm:pb-0"
          >
            <div className="flex flex-col items-center sm:flex-row">
              <span
                className={cn(
                  "z-10 flex size-6 shrink-0 items-center justify-center border",
                  done ? "border-ink bg-ink text-paper" : "border-rule bg-paper",
                )}
              >
                {done && !current && <Icon icon={CheckmarkCircle02Icon} size={14} />}
                {current && <span className="mark" aria-hidden />}
              </span>
              {index < ORDER_STEPS.length - 1 && (
                <span
                  aria-hidden
                  className={cn(
                    "w-px flex-1 sm:h-px sm:w-auto",
                    index < currentIndex ? "bg-ink" : "bg-rule",
                  )}
                />
              )}
            </div>
            <div className="space-y-0.5">
              <p className={cn("text-sm", done ? "font-medium text-ink" : "text-muted")}>{step}</p>
              <p className="caption text-muted">
                {at ? formatDateTime(at) : done ? "Done" : "Pending"}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
};
