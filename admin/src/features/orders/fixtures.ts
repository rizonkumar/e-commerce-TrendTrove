import { normalizeOrder } from "./normalize";
import type { ApiOrder, Order } from "./types";

/** Test data builders shared by the pure-logic specs. */
export const apiOrder = (overrides: Partial<ApiOrder> = {}): ApiOrder => ({
  _id: "6b1eb1cf3c6491f32c48e341",
  items: [
    { productId: "p1", name: "Top", image: "/static/p1.png", price: 500, size: "M", quantity: 2 },
  ],
  amount: 1000,
  subtotal: 1000,
  discount: 0,
  shipping: 0,
  address: { firstName: "Riya", lastName: "Sen", email: "riya@example.com", city: "Kolkata" },
  user: { name: "Riya Sen", email: "riya@example.com" },
  status: "Order Placed",
  paymentMethod: "COD",
  payment: false,
  date: Date.UTC(2026, 11, 1),
  ...overrides,
});

export const order = (overrides: Partial<ApiOrder> = {}): Order =>
  normalizeOrder(apiOrder(overrides));
