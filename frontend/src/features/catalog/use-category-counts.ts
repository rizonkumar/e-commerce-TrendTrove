import { useMemo } from "react";
import { CATEGORIES, type Category, type Product } from "./types";

export const countByCategory = (products: Product[]) =>
  Object.fromEntries(
    CATEGORIES.map((category) => [
      category,
      products.filter((product) => product.category === category).length,
    ]),
  ) as Record<Category, number>;

export const useCategoryCounts = (products: Product[] | undefined) =>
  useMemo(() => countByCategory(products ?? []), [products]);
