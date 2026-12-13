import { cn } from "@/lib/cn";

const tone = (status: string) => {
  if (status === "Delivered") return "text-success";
  if (status === "Cancelled") return "text-danger";
  return "text-ink";
};

/** Status as words with a shape, so it never relies on colour alone. */
export const StatusBadge = ({ status }: { status: string }) => (
  <span className={cn("caption inline-flex items-center gap-2", tone(status))}>
    <span
      aria-hidden
      className={cn(
        "inline-block size-2",
        status === "Cancelled"
          ? "border border-current"
          : status === "Delivered"
            ? "bg-current"
            : "bg-accent",
      )}
    />
    {status}
  </span>
);
