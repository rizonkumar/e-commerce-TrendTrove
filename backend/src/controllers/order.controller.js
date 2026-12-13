import { z } from "zod";
import { compactCart, subtractLines, toLines } from "../lib/cart.js";
import { readCart, updateCart, writeCart } from "../lib/cart-store.js";
import { cartMapSchema } from "./cart.controller.js";
import { badRequest, conflict, notFound } from "../lib/http-error.js";
import { isObjectId } from "../lib/ids.js";
import { transitionError } from "../lib/order-status.js";
import {
  createRazorpayOrder,
  createStripeSession,
  isRazorpaySignatureValid,
  isStripeSessionPaid,
  paymentOptions,
} from "../lib/payments.js";
import { priceOrder } from "../lib/pricing.js";
import {
  CANCELLABLE_STATUSES,
  liveOrdersOf,
  Order,
  ORDER_STATUSES,
  VISIBLE_TO_SHOPPER,
} from "../models/order.model.js";
import { Product } from "../models/product.model.js";

const text = (label, max = 80) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);

export const addressSchema = z.object({
  firstName: text("First name", 40),
  lastName: text("Last name", 40),
  email: z.string().trim().pipe(z.email("Enter a valid email address")),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s-]{10,15}$/, "Enter a valid phone number"),
  street: text("Street address", 120),
  city: text("City", 60),
  state: text("State", 60),
  zipcode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "PIN code must be 6 digits"),
  country: text("Country", 60).default("India"),
});

export const placeOrderSchema = z.object({
  address: addressSchema,
  paymentMethod: z.enum(["COD", "Stripe", "Razorpay"]),
  couponCode: z.string().trim().max(20).optional(),
});

export const quoteSchema = z.object({
  couponCode: z.string().trim().max(20).optional(),
  // Guests ask for a quote with their local cart; signed-in shoppers use the saved one
  cart: cartMapSchema.optional(),
});

export const statusSchema = z.object({
  orderId: z.string().refine(isObjectId, "Order not found"),
  status: z.enum(ORDER_STATUSES),
});

export const verifyStripeSchema = z.object({ sessionId: z.string().min(1) });
export const verifyRazorpaySchema = z.object({
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  signature: z.string().min(1),
});

/** Turn a cart map into priced line items using current catalogue data. */
const buildItems = async (cart) => {
  const lines = toLines(cart);
  const products = await Product.find({ _id: { $in: lines.map((line) => line.productId) } }).lean();
  const byId = new Map(products.map((product) => [String(product._id), product]));

  return lines.flatMap(({ productId, size, quantity }) => {
    const product = byId.get(productId);
    if (!product?.sizes.includes(size)) return [];
    return [
      { productId, name: product.name, image: product.image[0], price: product.price, size, quantity },
    ];
  });
};

const subtotalOf = (items) => items.reduce((sum, item) => sum + item.price * item.quantity, 0);

const findOwnOrder = async (orderId, userId) => {
  const order = isObjectId(orderId) ? await Order.findOne({ _id: orderId, userId }) : null;
  if (!order) throw notFound("We couldn't find that order");
  return order;
};

/** Facts that decide whether a coupon applies to this shopper. */
const couponContext = async (userId) => ({
  hasOrdered: Boolean(userId && (await Order.exists(liveOrdersOf(userId)))),
});

export const quote = async (req, res) => {
  const cart = req.userId ? (await readCart(req.userId)).cart : compactCart(req.body.cart);
  const items = await buildItems(cart);
  const pricing = priceOrder(subtotalOf(items), req.body.couponCode, await couponContext(req.userId));
  res.json({ success: true, items, ...pricing });
};

const isMethodEnabled = (method) => {
  const options = paymentOptions();
  return { COD: options.cod, Stripe: options.stripe, Razorpay: options.razorpay }[method];
};

/**
 * Start the provider's checkout for an online order and remember the provider's
 * id on it, so verification can only settle this checkout. The order is dropped
 * if that fails.
 */
const startOnlinePayment = async (order) => {
  try {
    if (order.paymentMethod === "Stripe") {
      const { sessionId, url } = await createStripeSession(order);
      order.providerOrderId = sessionId;
      await order.save();
      return { redirectUrl: url };
    }
    const razorpay = await createRazorpayOrder(order);
    order.providerOrderId = razorpay.orderId;
    await order.save();
    return { razorpay };
  } catch (error) {
    await Order.deleteOne({ _id: order._id });
    throw error;
  }
};

export const placeOrder = async (req, res) => {
  const { address, paymentMethod, couponCode } = req.body;
  if (!isMethodEnabled(paymentMethod)) {
    throw badRequest(`${paymentMethod} payments aren't enabled on this store`);
  }
  const { cart, version } = await readCart(req.userId);
  const items = await buildItems(cart);
  if (items.length === 0) throw badRequest("Your bag is empty");

  const pricing = priceOrder(subtotalOf(items), couponCode, await couponContext(req.userId));
  if (pricing.couponError) throw badRequest(pricing.couponError);

  const order = await Order.create({
    userId: req.userId,
    items,
    address,
    subtotal: pricing.subtotal,
    discount: pricing.discount,
    shipping: pricing.shipping,
    couponCode: pricing.coupon?.code,
    amount: pricing.total,
    paymentMethod,
    payment: false,
    status: "Order Placed",
    statusHistory: [{ status: "Order Placed" }],
  });

  if (paymentMethod === "COD") {
    // Empty the exact bag we priced. If it changed meanwhile (another tab, or a
    // double-submitted checkout) drop this order rather than place a duplicate.
    if (!(await writeCart(req.userId, version, {}))) {
      await Order.deleteOne({ _id: order._id });
      throw conflict("Your bag changed while placing the order. Please review it and try again");
    }
    return res.status(201).json({ success: true, message: "Order placed", order });
  }
  // Online orders stay hidden from the shopper until the payment is verified
  return res.status(201).json({ success: true, order, ...(await startOnlinePayment(order)) });
};

/**
 * Mark the order paid exactly once. Concurrent verifications race on the
 * `payment: false` filter; only the winner removes the bought items from the bag.
 */
const markPaid = async (order, paymentRef) => {
  const paid = await Order.findOneAndUpdate(
    { _id: order._id, payment: false },
    { $set: { payment: true, paymentRef } },
    { returnDocument: "after" },
  );
  if (!paid) return Order.findById(order._id);
  await updateCart(order.userId, (cart) => subtractLines(cart, order.items));
  return paid;
};

/** Load the shopper's order for verification; already-paid orders short-circuit. */
const orderToVerify = async (req, method) => {
  const order = await findOwnOrder(req.params.orderId, req.userId);
  if (!order.payment && order.paymentMethod !== method) {
    throw badRequest(`This order wasn't paid with ${method}`);
  }
  return order;
};

const paymentConfirmed = (res, order) =>
  res.json({ success: true, message: "Payment confirmed", order });

export const verifyStripe = async (req, res) => {
  const order = await orderToVerify(req, "Stripe");
  if (order.payment) return paymentConfirmed(res, order);
  if (!(await isStripeSessionPaid(req.body.sessionId, order))) {
    throw badRequest("Payment wasn't completed");
  }
  paymentConfirmed(res, await markPaid(order, req.body.sessionId));
};

export const verifyRazorpay = async (req, res) => {
  const order = await orderToVerify(req, "Razorpay");
  if (order.payment) return paymentConfirmed(res, order);
  if (!isRazorpaySignatureValid(req.body, order.providerOrderId)) {
    throw badRequest("Payment couldn't be verified");
  }
  paymentConfirmed(res, await markPaid(order, req.body.razorpayPaymentId));
};

export const listMyOrders = async (req, res) => {
  const orders = await Order.find({ userId: req.userId, ...VISIBLE_TO_SHOPPER }).sort({ date: -1 }).lean();
  res.json({ success: true, orders });
};

export const getMyOrder = async (req, res) => {
  const order = await findOwnOrder(req.params.orderId, req.userId);
  res.json({ success: true, order });
};

/** Atomically set the status of the order matching `filter`, recording it. Null if it moved meanwhile. */
const moveStatus = (filter, to, extra = {}) =>
  Order.findOneAndUpdate(
    filter,
    { $set: { status: to, ...extra }, $push: { statusHistory: { status: to, at: new Date() } } },
    { returnDocument: "after" },
  );

export const cancelMyOrder = async (req, res) => {
  const order = await findOwnOrder(req.params.orderId, req.userId);
  const cancelled = CANCELLABLE_STATUSES.includes(order.status)
    ? await moveStatus({ _id: order._id, status: order.status }, "Cancelled")
    : null;
  if (!cancelled) {
    const { status } = (await Order.findById(order._id).select("status").lean()) ?? order;
    throw conflict(`This order is already ${status.toLowerCase()} and can't be cancelled`);
  }
  res.json({ success: true, message: "Order cancelled", order: cancelled });
};

// Admin

export const listAllOrders = async (_req, res) => {
  const orders = await Order.find().sort({ date: -1 }).populate("user", "name email");
  res.json({ success: true, orders });
};

export const updateStatus = async (req, res) => {
  const { orderId, status } = req.body;
  const order = await Order.findById(orderId);
  if (!order) throw notFound("Order not found");
  if (order.status === status) {
    return res.json({ success: true, message: "Order status updated", order });
  }
  const error = transitionError(order, status);
  if (error) throw conflict(error);

  // Cash is collected on delivery
  const extra = status === "Delivered" && order.paymentMethod === "COD" ? { payment: true } : {};
  const updated = await moveStatus({ _id: order._id, status: order.status }, status, extra);
  if (!updated) throw conflict("This order was just updated. Refresh and try again");
  res.json({ success: true, message: "Order status updated", order: updated });
};
