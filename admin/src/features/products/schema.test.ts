import { describe, expect, it } from "vitest";
import { emptySlots, productSchema, toFormData, type ProductFormValues } from "./schema";

const valid: ProductFormValues = {
  name: "Linen Shirt",
  description: "A breathable linen shirt for summer.",
  price: 1499,
  category: "Men",
  subCategory: "Topwear",
  sizes: ["M", "L"],
  bestseller: true,
  images: [null, new File(["x"], "a.png", { type: "image/png" }), null, null],
};

describe("productSchema", () => {
  it("needs an image when adding but not when editing", () => {
    const noImages = { ...valid, images: emptySlots() };
    expect(productSchema("add").safeParse(noImages).success).toBe(false);
    expect(productSchema("edit").safeParse(noImages).success).toBe(true);
  });

  it("explains each invalid field", () => {
    const result = productSchema("add").safeParse({
      ...valid,
      name: "",
      price: Number.NaN,
      sizes: [],
    });
    expect(result.success).toBe(false);
    const paths = result.error?.issues.map((issue) => issue.path[0]);
    expect(paths).toEqual(expect.arrayContaining(["name", "price", "sizes"]));
  });
});

describe("toFormData", () => {
  it("serialises fields the way the API reads them and packs images in order", () => {
    const body = toFormData(valid, "abc");
    expect(body.get("id")).toBe("abc");
    expect(body.get("sizes")).toBe('["M","L"]');
    expect(body.get("bestseller")).toBe("true");
    expect(body.get("price")).toBe("1499");
    expect(body.get("image1")).toBeInstanceOf(File);
    expect(body.get("image2")).toBeNull();
  });
});
