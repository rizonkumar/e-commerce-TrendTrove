import { describe, expect, it } from "vitest";
import { toCatalogue } from "./catalog";
import {
  applyFilters,
  EMPTY_FILTERS,
  facetCounts,
  parseFilters,
  serializeFilters,
} from "./filters";
import type { ApiProduct } from "./types";

const make = (overrides: Partial<ApiProduct>): ApiProduct => ({
  _id: "id",
  name: "Cotton Top",
  description: "",
  price: 1000,
  image: ["/a.png"],
  category: "Women",
  subCategory: "Topwear",
  sizes: ["S", "M"],
  bestseller: false,
  date: 1,
  ...overrides,
});

const products = toCatalogue([
  make({ _id: "a", name: "Women Cotton Top", price: 999, date: 1, bestseller: true }),
  make({
    _id: "b",
    name: "Men Denim Jacket",
    category: "Men",
    subCategory: "Winterwear",
    price: 3499,
    date: 3,
    sizes: ["L", "XL"],
  }),
  make({
    _id: "c",
    name: "Kid Tapered Trouser",
    category: "Kids",
    subCategory: "Bottomwear",
    price: 2199,
    date: 2,
    ratingAverage: 4.5,
    ratingCount: 2,
  }),
]);

describe("catalogue numbering", () => {
  it("numbers products oldest first", () => {
    expect(Object.fromEntries(products.map((p) => [p._id, p.no]))).toEqual({ a: 1, c: 2, b: 3 });
  });
});

describe("parseFilters / serializeFilters", () => {
  it("round-trips through the URL", () => {
    const filters = {
      ...EMPTY_FILTERS,
      q: "top",
      categories: ["Women" as const],
      sizes: ["M" as const],
      price: "under-1500" as const,
      sort: "newest" as const,
    };
    expect(parseFilters(serializeFilters(filters))).toEqual(filters);
  });

  it("ignores unknown values so shared links never break", () => {
    expect(parseFilters(new URLSearchParams("category=Aliens,Men&sort=bogus&price=free"))).toEqual({
      ...EMPTY_FILTERS,
      categories: ["Men"],
    });
  });

  it("omits defaults", () => {
    expect(serializeFilters(EMPTY_FILTERS).toString()).toBe("");
  });
});

describe("applyFilters", () => {
  const ids = (filters: Partial<typeof EMPTY_FILTERS>) =>
    applyFilters(products, { ...EMPTY_FILTERS, ...filters }).map((p) => p._id);

  it("matches every word of the query", () => {
    expect(ids({ q: "denim jacket" })).toEqual(["b"]);
    expect(ids({ q: "denim top" })).toEqual([]);
  });

  it("combines category, size and price", () => {
    expect(ids({ categories: ["Men", "Kids"] })).toHaveLength(2);
    expect(ids({ sizes: ["XL"] })).toEqual(["b"]);
    expect(ids({ price: "1500-2500" })).toEqual(["c"]);
  });

  it("sorts", () => {
    expect(ids({ sort: "price-asc" })).toEqual(["a", "c", "b"]);
    expect(ids({ sort: "newest" })).toEqual(["b", "c", "a"]);
    expect(ids({ sort: "featured" })[0]).toBe("a");
    expect(ids({ sort: "rating" })[0]).toBe("c");
  });
});

describe("facetCounts", () => {
  it("applies every filter except the facet's own", () => {
    const counts = facetCounts(products, { ...EMPTY_FILTERS, categories: ["Women"] });
    expect(counts.categories).toEqual({ Women: 1, Men: 1, Kids: 1 });
    expect(counts.types).toEqual({ Topwear: 1 });
  });
});
