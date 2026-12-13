import { describe, expect, it } from "vitest";
import { allowedNextStatuses, isOpen, toOrderStatus, transitionError } from "./status";

describe("transitionError", () => {
  it("allows forward moves, including skipping steps", () => {
    const order = { status: "Processing", paymentMethod: "COD" as const, payment: false };
    expect(transitionError(order, "Shipped")).toBeNull();
    expect(transitionError(order, "Delivered")).toBeNull();
  });

  it("refuses backward moves", () => {
    expect(transitionError({ status: "Shipped", paymentMethod: "COD" }, "Processing")).toBe(
      "An order can't move back from Shipped to Processing",
    );
  });

  it("treats Delivered and Cancelled as final", () => {
    expect(transitionError({ status: "Delivered", paymentMethod: "COD" }, "Cancelled")).toMatch(
      /delivered/,
    );
    expect(transitionError({ status: "Cancelled", paymentMethod: "COD" }, "Processing")).toMatch(
      /cancelled/,
    );
  });

  it("only lets unpaid online orders be cancelled", () => {
    const unpaid = { status: "Order Placed", paymentMethod: "Stripe" as const, payment: false };
    expect(transitionError(unpaid, "Processing")).toMatch(/hasn't been paid/);
    expect(transitionError(unpaid, "Cancelled")).toBeNull();
    expect(transitionError({ ...unpaid, payment: true }, "Processing")).toBeNull();
  });

  it("ranks legacy statuses as Order Placed", () => {
    const legacy = {
      status: "Payment Received",
      paymentMethod: "Razorpay" as const,
      payment: true,
    };
    expect(transitionError(legacy, "Order Placed")).toBeNull();
    expect(transitionError(legacy, "Shipped")).toBeNull();
  });
});

describe("allowedNextStatuses", () => {
  it("lists every later status plus Cancelled for a paid or COD order", () => {
    expect(
      allowedNextStatuses({ status: "Processing", paymentMethod: "COD", payment: false }),
    ).toEqual(["Shipped", "Out for Delivery", "Delivered", "Cancelled"]);
  });

  it("offers only Cancelled for an unpaid online order", () => {
    expect(
      allowedNextStatuses({ status: "Order Placed", paymentMethod: "Razorpay", payment: false }),
    ).toEqual(["Cancelled"]);
  });

  it("offers nothing once an order is final", () => {
    expect(allowedNextStatuses({ status: "Delivered", paymentMethod: "COD" })).toEqual([]);
    expect(allowedNextStatuses({ status: "Cancelled", paymentMethod: "COD" })).toEqual([]);
  });

  it("lets a legacy order move onto the current lifecycle", () => {
    expect(
      allowedNextStatuses({ status: "Payment Received", paymentMethod: "Stripe", payment: true }),
    ).toContain("Order Placed");
  });
});

describe("helpers", () => {
  it("maps unknown statuses to Order Placed", () => {
    expect(toOrderStatus("Payment Received")).toBe("Order Placed");
    expect(toOrderStatus("Shipped")).toBe("Shipped");
  });

  it("knows which orders are open", () => {
    expect(isOpen("Shipped")).toBe(true);
    expect(isOpen("Delivered")).toBe(false);
    expect(isOpen("Cancelled")).toBe(false);
  });
});
