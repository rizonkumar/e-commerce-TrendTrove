import { describe, expect, it } from "vitest";
import { normalizeOrder } from "./normalize";
import type { ApiOrder } from "./types";

const base: ApiOrder = {
  _id: "abc123def456",
  items: [],
  amount: 1099,
  address: {},
  status: "Order Placed",
  paymentMethod: "COD",
  payment: false,
  date: Date.UTC(2026, 0, 1),
};

describe("normalizeOrder", () => {
  it("reads v2 item snapshots and totals", () => {
    const order = normalizeOrder({
      ...base,
      items: [
        { productId: "p1", name: "Top", image: "/x.png", price: 500, size: "M", quantity: 2 },
      ],
      subtotal: 1000,
      shipping: 99,
      address: {
        firstName: "Riya",
        lastName: "Sen",
        street: "12 Park St",
        city: "Kolkata",
        state: "WB",
        zipcode: "700016",
        country: "India",
      },
    });
    expect(order.itemCount).toBe(2);
    expect(order.shipping).toBe(99);
    expect(order.address).toEqual({
      name: "Riya Sen",
      lines: ["12 Park St", "Kolkata, WB 700016", "India"],
      phone: undefined,
    });
    expect(order.cancellable).toBe(true);
  });

  it("flattens legacy cart-map items and old address fields", () => {
    const order = normalizeOrder({
      ...base,
      status: "Shipped",
      items: [{ p1: { M: 1, L: 2 }, p2: { S: 0 } }],
      address: { streetAddress: "1 Old Rd", city: "Pune", contactNumber: "999" },
    });
    expect(order.items).toEqual([
      { productId: "p1", size: "M", quantity: 1 },
      { productId: "p1", size: "L", quantity: 2 },
    ]);
    expect(order.address.lines[0]).toBe("1 Old Rd");
    expect(order.address.phone).toBe("999");
    expect(order.subtotal).toBe(1099);
    expect(order.cancellable).toBe(false);
    expect(order.history).toHaveLength(1);
  });
});
