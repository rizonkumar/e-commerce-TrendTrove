import type { BadgeTone } from "@/components/ui/Badge";
import { ORDER_STATUSES, type OrderStatus, type PaymentMethod } from "./types";

/**
 * Mirrors the API's lifecycle rules (backend/src/lib/order-status.js) so the panel only
 * offers moves the server will accept. The server stays the authority: a refused move
 * still comes back as a 409 with a message, which the UI shows.
 */
const FINAL: readonly string[] = ["Delivered", "Cancelled"];

export const isOrderStatus = (status: string): status is OrderStatus =>
  (ORDER_STATUSES as readonly string[]).includes(status);

/** Legacy statuses such as "Payment Received" rank as "Order Placed". */
export const toOrderStatus = (status: string): OrderStatus =>
  isOrderStatus(status) ? status : "Order Placed";

interface Transitionable {
  status: string;
  paymentMethod?: PaymentMethod;
  payment?: boolean;
}

/** Why `order` can't move to `next`, or null when the move is allowed. */
export const transitionError = (order: Transitionable, next: OrderStatus): string | null => {
  const { status } = order;
  if (status === next) return null;
  if (FINAL.includes(status))
    return `This order is ${status.toLowerCase()} and can't change status`;
  if (next === "Cancelled") return null;
  if (order.paymentMethod !== "COD" && !order.payment) {
    return "This order hasn't been paid yet, so it can only be cancelled";
  }
  const from = Math.max((ORDER_STATUSES as readonly string[]).indexOf(status), 0);
  if (ORDER_STATUSES.indexOf(next) < from) {
    return `An order can't move back from ${status} to ${next}`;
  }
  return null;
};

/** The statuses an admin can move this order to, in lifecycle order. */
export const allowedNextStatuses = (order: Transitionable): OrderStatus[] =>
  ORDER_STATUSES.filter((next) => next !== order.status && transitionError(order, next) === null);

/** Open orders still need someone to act on them. */
export const isOpen = (status: OrderStatus) => !FINAL.includes(status);

export const statusTone = (status: OrderStatus): BadgeTone => {
  if (status === "Delivered") return "success";
  if (status === "Cancelled") return "danger";
  if (status === "Order Placed") return "accent";
  return "neutral";
};
