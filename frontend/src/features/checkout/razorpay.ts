import type { RazorpayCheckout } from "../orders/api";

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: "payment.failed", handler: () => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

const loadScript = () =>
  new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Couldn't load Razorpay checkout"));
    document.body.append(script);
  });

/** Open Razorpay's checkout and resolve with the signed payment, or reject if it's dismissed. */
export const payWithRazorpay = async (
  checkout: RazorpayCheckout,
  prefill: { name: string; email: string; contact: string },
) => {
  await loadScript();
  const Razorpay = window.Razorpay;
  if (!Razorpay) throw new Error("Razorpay checkout is unavailable");

  return new Promise<{ razorpayOrderId: string; razorpayPaymentId: string; signature: string }>(
    (resolve, reject) => {
      const instance = new Razorpay({
        key: checkout.keyId,
        order_id: checkout.orderId,
        amount: checkout.amount,
        currency: checkout.currency,
        name: "TrendTrove",
        prefill,
        theme: { color: "#1d1b18" },
        handler: (response: RazorpayResponse) =>
          resolve({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature,
          }),
        modal: { ondismiss: () => reject(new Error("Payment cancelled")) },
      });
      instance.on("payment.failed", () => reject(new Error("Payment failed")));
      instance.open();
    },
  );
};
