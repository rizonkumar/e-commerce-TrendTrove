import { describe, expect, it } from "vitest";
import { toCatalogue } from "../catalog/catalog";
import type { ApiProduct } from "../catalog/types";
import { addToLine, countItems, MAX_QUANTITY, setLine, subtotalOf, toCartLines } from "./lines";

const [product] = toCatalogue([
  {
    _id: "p1",
    name: "Top",
    description: "",
    price: 500,
    image: [],
    category: "Women",
    subCategory: "Topwear",
    sizes: ["M"],
    bestseller: false,
    date: 1,
  } satisfies ApiProduct,
]);

describe("cart lines", () => {
  it("adds, clamps and removes", () => {
    let cart = addToLine({}, "p1", "M", 2);
    expect(cart).toEqual({ p1: { M: 2 } });
    cart = addToLine(cart, "p1", "M", 50);
    expect(cart.p1?.M).toBe(MAX_QUANTITY);
    expect(setLine(cart, "p1", "M", 0)).toEqual({});
  });

  it("counts items and prices lines", () => {
    const cart = { p1: { M: 2 }, gone: { L: 1 } };
    expect(countItems(cart)).toBe(3);
    const lines = toCartLines(cart, new Map(product ? [["p1", product]] : []));
    expect(lines).toHaveLength(1); // products no longer sold are dropped
    expect(subtotalOf(lines)).toBe(1000);
  });
});
