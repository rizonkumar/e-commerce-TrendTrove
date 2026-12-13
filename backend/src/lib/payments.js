import { createHmac, timingSafeEqual } from "node:crypto";
import Razorpay from "razorpay";
import Stripe from "stripe";
import { env } from "../config/env.js";
import { badRequest } from "./http-error.js";

/**
 * Online payments are optional: each provider turns on when its keys are set.
 * Without keys the storefront only offers cash on delivery.
 */
const stripe = env.stripeEnabled ? new Stripe(env.STRIPE_SECRET_KEY) : null;
const razorpay = env.razorpayEnabled
  ? new Razorpay({ key_id: env.RAZORPAY_KEY_ID, key_secret: env.RAZORPAY_KEY_SECRET })
  : null;

const toPaise = (rupees) => Math.round(rupees * 100);

export const paymentOptions = () => ({
  cod: true,
  stripe: env.stripeEnabled,
  razorpay: env.razorpayEnabled,
  razorpayKeyId: env.razorpayEnabled ? env.RAZORPAY_KEY_ID : null,
});

const requireProvider = (client, name) => {
  if (!client) throw badRequest(`${name} payments aren't enabled on this store`);
  return client;
};

/**
 * One Checkout line for the whole order, so discounts and shipping stay exact.
 * Returns the session id (kept on the order) and the hosted checkout URL.
 */
export const createStripeSession = async (order) => {
  const session = await requireProvider(stripe, "Stripe").checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "inr",
          unit_amount: toPaise(order.amount),
          product_data: {
            name: `TrendTrove order #${String(order._id).slice(-6).toUpperCase()}`,
            description: `${order.items.length} item(s)`,
          },
        },
      },
    ],
    metadata: { orderId: String(order._id) },
    success_url: `${env.CLIENT_URL}/checkout/verify?provider=stripe&orderId=${order._id}&sessionId={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.CLIENT_URL}/checkout?cancelled=1`,
  });
  return { sessionId: session.id, url: session.url };
};

/** The session must be paid, belong to this order and cover its full amount. */
export const isStripeSessionPaid = async (sessionId, order) => {
  const session = await requireProvider(stripe, "Stripe").checkout.sessions.retrieve(sessionId);
  return (
    session.payment_status === "paid" &&
    session.metadata?.orderId === String(order._id) &&
    session.amount_total === toPaise(order.amount) &&
    session.currency === "inr"
  );
};

export const createRazorpayOrder = async (order) => {
  const created = await requireProvider(razorpay, "Razorpay").orders.create({
    amount: toPaise(order.amount),
    currency: "INR",
    receipt: String(order._id),
  });
  return {
    keyId: env.RAZORPAY_KEY_ID,
    orderId: created.id,
    amount: created.amount,
    currency: created.currency,
  };
};

/**
 * Verify the checkout signature: HMAC-SHA256(order_id|payment_id, key_secret).
 * `expectedOrderId` is the Razorpay order created for our order, so a valid
 * signature from a different (cheaper) checkout can't settle this one.
 */
export const isRazorpaySignatureValid = (
  { razorpayOrderId, razorpayPaymentId, signature },
  expectedOrderId,
) => {
  requireProvider(razorpay, "Razorpay");
  if (!expectedOrderId || razorpayOrderId !== expectedOrderId) return false;
  const expected = createHmac("sha256", env.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));
  return a.length === b.length && timingSafeEqual(a, b);
};
