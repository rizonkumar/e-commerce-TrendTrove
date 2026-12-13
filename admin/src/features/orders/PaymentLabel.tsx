import { cn } from "@/lib/cn";
import type { Order } from "./types";

const METHOD: Record<Order["paymentMethod"], string> = {
  COD: "Cash on delivery",
  Stripe: "Stripe",
  Razorpay: "Razorpay",
};

/** Method and paid state, as words: "COD · Unpaid". */
export const PaymentLabel = ({ order, long }: { order: Order; long?: boolean }) => (
  <span className="inline-flex flex-wrap items-baseline gap-x-1.5 text-sm">
    <span>{long ? METHOD[order.paymentMethod] : order.paymentMethod}</span>
    <span aria-hidden className="text-muted">
      ·
    </span>
    <span className={cn("caption", order.paid ? "text-success" : "text-muted")}>
      {order.paid ? "Paid" : "Unpaid"}
    </span>
  </span>
);
