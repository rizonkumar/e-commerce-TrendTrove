import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { transitionError } from "../src/lib/order-status.js";

const cod = (status) => ({ status, paymentMethod: "COD", payment: false });

describe("transitionError", () => {
  it("allows forward moves and no-ops", () => {
    assert.equal(transitionError(cod("Order Placed"), "Shipped"), null);
    assert.equal(transitionError(cod("Shipped"), "Delivered"), null);
    assert.equal(transitionError(cod("Delivered"), "Delivered"), null);
  });

  it("refuses to move an order backwards", () => {
    assert.match(transitionError(cod("Shipped"), "Processing"), /move back/);
  });

  it("treats Delivered and Cancelled as final", () => {
    assert.match(transitionError(cod("Cancelled"), "Order Placed"), /cancelled/);
    assert.match(transitionError(cod("Delivered"), "Cancelled"), /delivered/);
  });

  it("allows cancelling until delivery", () => {
    assert.equal(transitionError(cod("Out for Delivery"), "Cancelled"), null);
  });

  it("won't fulfil an unpaid online order", () => {
    const unpaid = { status: "Order Placed", paymentMethod: "Stripe", payment: false };
    assert.match(transitionError(unpaid, "Shipped"), /hasn't been paid/);
    assert.equal(transitionError(unpaid, "Cancelled"), null);
    assert.equal(transitionError({ ...unpaid, payment: true }, "Shipped"), null);
  });

  it("ranks legacy statuses as Order Placed", () => {
    const legacy = { status: "Payment Received", paymentMethod: "Razorpay", payment: true };
    assert.equal(transitionError(legacy, "Processing"), null);
    assert.equal(transitionError(legacy, "Order Placed"), null);
  });
});
