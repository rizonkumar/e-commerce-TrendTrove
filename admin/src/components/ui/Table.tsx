import { ArrowDown01Icon, ArrowUp01Icon, ArrowUpDownIcon } from "@hugeicons/core-free-icons";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/** Dense data table. The wrapper scrolls on its own so the page never does. */
export const Table = ({ className, children, ...props }: ComponentProps<"table">) => (
  <div className="overflow-x-auto border-y border-rule">
    <table className={cn("w-full border-collapse text-left text-sm", className)} {...props}>
      {children}
    </table>
  </div>
);

export const THead = ({ children }: { children: ReactNode }) => (
  <thead className="bg-surface">{children}</thead>
);

export const TBody = ({ children }: { children: ReactNode }) => (
  <tbody className="divide-y divide-rule">{children}</tbody>
);

export const TH = ({ className, children, ...props }: ComponentProps<"th">) => (
  <th
    scope="col"
    className={cn(
      "caption h-10 px-3 font-normal whitespace-nowrap text-muted first:pl-4 last:pr-4",
      className,
    )}
    {...props}
  >
    {children}
  </th>
);

export type SortDirection = "asc" | "desc";

interface SortableTHProps extends Omit<ComponentProps<"th">, "onClick"> {
  /** Current direction when this column is the sort key, otherwise undefined. */
  direction?: SortDirection;
  onSort: () => void;
  align?: "left" | "right";
}

/** A column header that sorts. aria-sort tells assistive tech the current order. */
export const SortableTH = ({
  direction,
  onSort,
  align = "left",
  className,
  children,
  ...props
}: SortableTHProps) => (
  <TH
    aria-sort={direction === "asc" ? "ascending" : direction === "desc" ? "descending" : "none"}
    className={cn("px-1.5 first:pl-2.5 last:pr-2.5", className)}
    {...props}
  >
    <button
      type="button"
      onClick={onSort}
      className={cn(
        "caption inline-flex h-8 items-center gap-1.5 rounded-xs px-1.5 transition-colors hover:bg-surface-2 hover:text-ink",
        direction && "text-ink",
        align === "right" && "flex-row-reverse",
      )}
    >
      {children}
      <Icon
        icon={
          direction === "asc"
            ? ArrowUp01Icon
            : direction === "desc"
              ? ArrowDown01Icon
              : ArrowUpDownIcon
        }
        size={14}
        className={direction ? "text-ink" : "text-muted/70"}
      />
    </button>
  </TH>
);

export const TR = ({
  className,
  interactive,
  ...props
}: ComponentProps<"tr"> & { interactive?: boolean }) => (
  <tr
    className={cn(
      "transition-colors duration-150",
      interactive && "cursor-pointer hover:bg-surface has-[:focus-visible]:bg-surface",
      className,
    )}
    {...props}
  />
);

export const TD = ({ className, ...props }: ComponentProps<"td">) => (
  <td className={cn("px-3 py-3 align-middle first:pl-4 last:pr-4", className)} {...props} />
);
