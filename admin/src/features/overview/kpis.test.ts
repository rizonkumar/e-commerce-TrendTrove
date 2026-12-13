import { describe, expect, it } from "vitest";
import { order } from "../orders/fixtures";
import { computeKpis, recentOrders, statusBreakdown, topProducts } from "./kpis";

const orders = [
  order({ _id: "o1", amount: 1000, status: "Order Placed", date: 1 }),
  order({ _id: "o2", amount: 2000, status: "Delivered", date: 3 }),
  order({ _id: "o3", amount: 5000, status: "Cancelled", date: 2 }),
  order({
    _id: "o4",
    amount: 3000,
    status: "Payment Received",
    date: 4,
    items: [{ legacy: { L: 3 } }],
  }),
];

describe("computeKpis", () => {
  it("excludes cancelled orders from revenue and the average", () => {
    expect(computeKpis(orders)).toEqual({
      revenue: 6000,
      orders: 4,
      averageOrderValue: 2000,
      openOrders: 2,
      cancelled: 1,
    });
  });

  it("is all zeros with no orders", () => {
    expect(computeKpis([])).toEqual({
      revenue: 0,
      orders: 0,
      averageOrderValue: 0,
      openOrders: 0,
      cancelled: 0,
    });
  });
});

describe("statusBreakdown", () => {
  it("keeps every status in lifecycle order, legacy counted as Order Placed", () => {
    const breakdown = statusBreakdown(orders);
    expect(breakdown.map((row) => row.status)).toEqual([
      "Order Placed",
      "Processing",
      "Shipped",
      "Out for Delivery",
      "Delivered",
      "Cancelled",
    ]);
    expect(breakdown[0]).toEqual({ status: "Order Placed", count: 2, share: 0.5 });
    expect(statusBreakdown([]).every((row) => row.share === 0)).toBe(true);
  });
});

describe("recentOrders", () => {
  it("returns the newest first", () => {
    expect(recentOrders(orders, 2).map((item) => item.id)).toEqual(["o4", "o2"]);
  });
});

describe("topProducts", () => {
  it("ranks by units, skips cancelled orders and fills legacy items from the catalogue", () => {
    const top = topProducts(orders, 5, new Map([["legacy", { name: "Old Jacket", price: 100 }]]));
    // p1 appears in o1 and o2 (2 units each); o3 is cancelled
    expect(top[0]).toMatchObject({ productId: "p1", units: 4, revenue: 2000 });
    expect(top[1]).toMatchObject({
      productId: "legacy",
      name: "Old Jacket",
      units: 3,
      revenue: 300,
    });
    expect(top).toHaveLength(2);
  });
});
