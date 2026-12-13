import { describe, expect, it } from "vitest";
import { countByStatus, DEFAULT_ORDER_SORT, filterOrders } from "./filter";
import { order } from "./fixtures";

const orders = [
  order({ _id: "aaaaaaaaaaaaaaaaaa111111", amount: 500, date: 1, status: "Shipped" }),
  order({
    _id: "bbbbbbbbbbbbbbbbbb222222",
    amount: 3000,
    date: 3,
    user: { name: "Arjun Mehta", email: "arjun@example.com" },
  }),
  order({ _id: "cccccccccccccccccc333333", amount: 1200, date: 2, status: "Payment Received" }),
];

const all = { search: "", status: "all" as const, sort: DEFAULT_ORDER_SORT };

describe("filterOrders", () => {
  it("sorts newest first by default", () => {
    expect(filterOrders(orders, all).map((item) => item.date)).toEqual([3, 2, 1]);
  });

  it("searches by short id with or without #, name and email", () => {
    expect(filterOrders(orders, { ...all, search: "#222222" })).toHaveLength(1);
    expect(filterOrders(orders, { ...all, search: "333333" })).toHaveLength(1);
    expect(filterOrders(orders, { ...all, search: "ARJUN" })).toHaveLength(1);
    expect(filterOrders(orders, { ...all, search: "riya@example" })).toHaveLength(2);
  });

  it("filters by lifecycle status, counting legacy statuses as Order Placed", () => {
    expect(filterOrders(orders, { ...all, status: "Order Placed" })).toHaveLength(2);
    expect(filterOrders(orders, { ...all, status: "Shipped" })).toHaveLength(1);
  });

  it("sorts by total and by customer", () => {
    expect(
      filterOrders(orders, { ...all, sort: { key: "total", direction: "asc" } }).map(
        (item) => item.amount,
      ),
    ).toEqual([500, 1200, 3000]);
    expect(
      filterOrders(orders, { ...all, sort: { key: "customer", direction: "asc" } })[0]?.customer
        .name,
    ).toBe("Arjun Mehta");
  });
});

describe("countByStatus", () => {
  it("counts every status for the current search", () => {
    const counts = countByStatus(orders);
    expect(counts.all).toBe(3);
    expect(counts["Order Placed"]).toBe(2);
    expect(counts.Shipped).toBe(1);
    expect(counts.Delivered).toBe(0);
    expect(countByStatus(orders, "arjun").all).toBe(1);
  });
});
