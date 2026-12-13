import { describe, expect, it } from "vitest";
import { apiOrder } from "./fixtures";
import { normalizeAddress, normalizeItems, normalizeOrder } from "./normalize";

describe("normalizeItems", () => {
  it("reads v2 item snapshots", () => {
    expect(
      normalizeItems([
        { productId: "p1", name: "Top", image: "/x.png", price: 500, size: "M", quantity: 2 },
      ]),
    ).toEqual([
      { productId: "p1", name: "Top", image: "/x.png", price: 500, size: "M", quantity: 2 },
    ]);
  });

  it("flattens legacy cart maps and drops zero quantities", () => {
    expect(normalizeItems([{ p1: { M: 1, L: 2 }, p2: { S: 0 } }])).toEqual([
      { productId: "p1", size: "M", quantity: 1 },
      { productId: "p1", size: "L", quantity: 2 },
    ]);
  });

  it("ignores values that aren't items", () => {
    expect(normalizeItems([null, "x", 3, { p1: "M" }])).toEqual([]);
  });
});

describe("normalizeAddress", () => {
  it("formats a v2 address", () => {
    expect(
      normalizeAddress({
        firstName: "Riya",
        lastName: "Sen",
        email: "riya@example.com",
        phone: "98765",
        street: "12 Park St",
        city: "Kolkata",
        state: "WB",
        zipcode: "700016",
        country: "India",
      }),
    ).toEqual({
      name: "Riya Sen",
      lines: ["12 Park St", "Kolkata, WB 700016", "India"],
      phone: "98765",
      email: "riya@example.com",
    });
  });

  it("reads legacy streetAddress and contactNumber, and survives a missing address", () => {
    const legacy = normalizeAddress({
      streetAddress: "1 Old Rd",
      city: "Pune",
      contactNumber: "999",
    });
    expect(legacy.lines).toEqual(["1 Old Rd", "Pune"]);
    expect(legacy.phone).toBe("999");
    expect(normalizeAddress(null)).toEqual({
      name: "",
      lines: [],
      phone: undefined,
      email: undefined,
    });
  });
});

describe("normalizeOrder", () => {
  it("derives the number, counts and customer", () => {
    const order = normalizeOrder(apiOrder({ shipping: 99, amount: 1099 }));
    expect(order.number).toBe("#48E341");
    expect(order.itemCount).toBe(2);
    expect(order.customer).toEqual({ name: "Riya Sen", email: "riya@example.com" });
    expect(order.status).toBe("Order Placed");
  });

  it("falls back to the address when the customer account is gone", () => {
    const order = normalizeOrder(apiOrder({ user: null }));
    expect(order.customer.name).toBe("Riya Sen");
    expect(normalizeOrder(apiOrder({ user: null, address: {} })).customer.name).toBe(
      "Unknown customer",
    );
  });

  it("handles a legacy order: cart-map items, old status, no history or subtotal", () => {
    const order = normalizeOrder(
      apiOrder({
        items: [{ p1: { M: 1 } }],
        status: "Payment Received",
        subtotal: undefined,
        shipping: 50,
        discount: 0,
        amount: 1050,
        statusHistory: undefined,
      }),
    );
    expect(order.rawStatus).toBe("Payment Received");
    expect(order.status).toBe("Order Placed");
    expect(order.subtotal).toBe(1000);
    expect(order.history).toEqual([
      { status: "Payment Received", at: new Date(Date.UTC(2026, 11, 1)).toISOString() },
    ]);
  });
});
