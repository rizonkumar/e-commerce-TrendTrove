import { describe, expect, it } from "vitest";
import type { ApiOrder } from "../orders/types";
import { lastUsedAddress } from "./last-address";

const order = (date: number, address: ApiOrder["address"]): ApiOrder => ({
  _id: String(date),
  items: [],
  amount: 0,
  address,
  status: "Order Placed",
  paymentMethod: "COD",
  payment: false,
  date,
});

const valid = {
  firstName: "Riya",
  lastName: "Sen",
  email: "riya@example.com",
  phone: "9876543210",
  street: "14 Park Street",
  city: "Kolkata",
  state: "West Bengal",
  zipcode: "700016",
  country: "India",
};

describe("lastUsedAddress", () => {
  it("returns the newest valid address", () => {
    const older = order(1, { ...valid, city: "Pune" });
    const newer = order(2, valid);
    expect(lastUsedAddress([older, newer])?.city).toBe("Kolkata");
  });

  it("skips addresses that no longer validate and maps legacy fields", () => {
    const broken = order(3, { ...valid, zipcode: "12" });
    const { street, phone, ...rest } = valid;
    const legacy = order(2, { ...rest, streetAddress: street, contactNumber: phone });
    expect(lastUsedAddress([broken, legacy])).toEqual(valid);
  });

  it("returns null with no usable address", () => {
    expect(lastUsedAddress([])).toBeNull();
  });
});
