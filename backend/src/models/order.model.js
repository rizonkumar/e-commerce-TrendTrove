import mongoose from "mongoose";

export { CANCELLABLE_STATUSES, ORDER_STATUSES } from "../lib/order-status.js";

export const PAYMENT_METHODS = ["COD", "Stripe", "Razorpay"];

/** Orders a shopper can see: COD, or online orders that were paid. */
export const VISIBLE_TO_SHOPPER = { $or: [{ paymentMethod: "COD" }, { payment: true }] };

/** A shopper's real (visible, not cancelled) orders. */
export const liveOrdersOf = (userId) => ({
  userId: String(userId),
  status: { $ne: "Cancelled" },
  ...VISIBLE_TO_SHOPPER,
});

const orderSchema = new mongoose.Schema(
  {
    // Stored as a string for compatibility with orders created before v2
    userId: { type: String, required: true },
    // v2 orders hold snapshots taken at checkout, so later catalogue edits never
    // rewrite what was bought: { productId, name, image, price, size, quantity }.
    // Orders created before v2 hold the raw cart map instead.
    items: { type: [mongoose.Schema.Types.Mixed], required: true },
    subtotal: { type: Number },
    discount: { type: Number, default: 0 },
    shipping: { type: Number, default: 0 },
    couponCode: { type: String },
    amount: { type: Number, required: true },
    address: { type: Object, required: true },
    // Not an enum: legacy orders may carry statuses such as "Payment Received".
    // New transitions are validated against ORDER_STATUSES in the routes.
    status: { type: String, required: true, default: "Order Placed" },
    statusHistory: {
      type: [{ status: String, at: { type: Date, default: Date.now }, _id: false }],
      default: [],
    },
    paymentMethod: { type: String, required: true, enum: PAYMENT_METHODS },
    payment: { type: Boolean, required: true, default: false },
    paymentRef: { type: String },
    // The provider's checkout id (Stripe session / Razorpay order) issued for this order
    providerOrderId: { type: String },
    date: { type: Number, required: true, default: Date.now },
  },
  { toJSON: { virtuals: true }, toObject: { virtuals: true } },
);

orderSchema.index({ userId: 1, date: -1 });
orderSchema.index({ date: -1 });

orderSchema.virtual("user", {
  ref: "user",
  localField: "userId",
  foreignField: "_id",
  justOne: true,
});

export const Order = mongoose.models.order || mongoose.model("order", orderSchema);
