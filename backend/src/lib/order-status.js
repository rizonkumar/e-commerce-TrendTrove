/**
 * Order lifecycle rules, kept pure so they can be tested without a database.
 */
export const ORDER_STATUSES = [
  "Order Placed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

/** Shoppers can cancel until the parcel leaves the warehouse. */
export const CANCELLABLE_STATUSES = ["Order Placed", "Processing"];

const FINAL_STATUSES = ["Delivered", "Cancelled"];

/**
 * Why an admin can't move `order` to `next`, or null when the move is allowed.
 * Orders only move forward; Delivered and Cancelled are final; an online order
 * can't be fulfilled before it's paid. Legacy statuses (e.g. "Payment Received")
 * rank as "Order Placed".
 * @param {{ status: string, paymentMethod?: string, payment?: boolean }} order
 * @param {string} next
 */
export const transitionError = (order, next) => {
  const { status } = order;
  if (status === next) return null;
  if (FINAL_STATUSES.includes(status)) return `This order is ${status.toLowerCase()} and can't change status`;
  if (next === "Cancelled") return null;
  if (order.paymentMethod !== "COD" && !order.payment) {
    return "This order hasn't been paid yet, so it can only be cancelled";
  }
  if (ORDER_STATUSES.indexOf(next) < Math.max(ORDER_STATUSES.indexOf(status), 0)) {
    return `An order can't move back from ${status} to ${next}`;
  }
  return null;
};
