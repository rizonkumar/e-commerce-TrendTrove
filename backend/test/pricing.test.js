import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { FREE_SHIPPING_THRESHOLD, priceOrder, SHIPPING_FEE } from "../src/lib/pricing.js";

describe("priceOrder", () => {
  it("charges shipping below the free threshold", () => {
    const quote = priceOrder(1000);
    assert.equal(quote.shipping, SHIPPING_FEE);
    assert.equal(quote.total, 1000 + SHIPPING_FEE);
  });

  it("ships free at the threshold", () => {
    assert.equal(priceOrder(FREE_SHIPPING_THRESHOLD).shipping, 0);
  });

  it("applies a percentage coupon case-insensitively", () => {
    const quote = priceOrder(2000, "welcome10");
    assert.equal(quote.discount, 200);
    assert.equal(quote.coupon.code, "WELCOME10");
  });

  it("rejects a coupon below its minimum subtotal", () => {
    const quote = priceOrder(1000, "TROVE500");
    assert.equal(quote.discount, 0);
    assert.match(quote.couponError, /TROVE500/);
  });

  it("rejects unknown codes without failing the quote", () => {
    const quote = priceOrder(1000, "NOPE");
    assert.equal(quote.couponError, "That code isn't valid");
    assert.equal(quote.total, 1000 + SHIPPING_FEE);
  });

  it("FREESHIP removes shipping", () => {
    assert.equal(priceOrder(500, "FREESHIP").shipping, 0);
  });

  it("limits WELCOME10 to a shopper's first order", () => {
    assert.equal(priceOrder(2000, "WELCOME10", { hasOrdered: false }).discount, 200);
    const repeat = priceOrder(2000, "WELCOME10", { hasOrdered: true });
    assert.equal(repeat.discount, 0);
    assert.match(repeat.couponError, /first order/);
    assert.equal(priceOrder(500, "FREESHIP", { hasOrdered: true }).shipping, 0);
  });
});
