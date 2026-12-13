import { describe, expect, it } from "vitest";
import { formatCatalogueNo, toCatalogue } from "./catalogue";
import { countByCategory, DEFAULT_PRODUCT_SORT, filterProducts } from "./filter";
import type { ApiProduct } from "./types";

const product = (overrides: Partial<ApiProduct>): ApiProduct => ({
  _id: "id",
  name: "Product",
  description: "A product description",
  price: 1000,
  image: [],
  category: "Men",
  subCategory: "Topwear",
  sizes: ["M"],
  date: 1,
  ...overrides,
});

const products = toCatalogue([
  product({
    _id: "a1",
    name: "Denim Jacket",
    price: 3499,
    date: 30,
    subCategory: "Winterwear",
    ratingAverage: 4,
  }),
  product({
    _id: "b2",
    name: "Cotton Top",
    price: 999,
    date: 10,
    category: "Women",
    ratingAverage: 4.5,
  }),
  product({ _id: "c3", name: "Kids Tee", price: 499, date: 20, category: "Kids" }),
]);

const all = { search: "", category: "all" as const, sort: DEFAULT_PRODUCT_SORT };

describe("toCatalogue", () => {
  it("numbers products oldest first", () => {
    expect(products.map((item) => [item._id, item.no])).toEqual([
      ["a1", 3],
      ["b2", 1],
      ["c3", 2],
    ]);
    expect(formatCatalogueNo(7)).toBe("No. 007");
  });
});

describe("filterProducts", () => {
  it("sorts newest first by default", () => {
    expect(filterProducts(products, all).map((item) => item._id)).toEqual(["a1", "c3", "b2"]);
  });

  it("searches name, type and catalogue number", () => {
    expect(filterProducts(products, { ...all, search: "denim" })).toHaveLength(1);
    expect(filterProducts(products, { ...all, search: "winterwear" })).toHaveLength(1);
    expect(filterProducts(products, { ...all, search: "No. 002" })[0]?._id).toBe("c3");
    expect(filterProducts(products, { ...all, search: "no" })).toHaveLength(0);
  });

  it("filters by category and sorts by price or rating", () => {
    expect(filterProducts(products, { ...all, category: "Women" })).toHaveLength(1);
    expect(
      filterProducts(products, { ...all, sort: { key: "price", direction: "asc" } }).map(
        (item) => item.price,
      ),
    ).toEqual([499, 999, 3499]);
    expect(
      filterProducts(products, { ...all, sort: { key: "rating", direction: "desc" } })[0]?._id,
    ).toBe("b2");
  });

  it("counts categories for the current search", () => {
    expect(countByCategory(products)).toEqual({ all: 3, Men: 1, Women: 1, Kids: 1 });
    expect(countByCategory(products, "cotton").all).toBe(1);
  });
});
