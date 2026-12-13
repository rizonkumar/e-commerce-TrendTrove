import type { ApiProduct, Product } from "./types";

/** Number products in the order they were added (oldest = 1), as the storefront does. */
export const toCatalogue = (products: readonly ApiProduct[]): Product[] => {
  const byAge = [...products].sort((a, b) => a.date - b.date);
  const numbers = new Map(byAge.map((product, index) => [product._id, index + 1]));
  return products.map((product) => ({ ...product, no: numbers.get(product._id) ?? 0 }));
};

/** "No. 007" */
export const formatCatalogueNo = (no: number) => `No. ${String(no).padStart(3, "0")}`;
