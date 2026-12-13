import type { ApiProduct, Product } from "./types";

/** How many of the most recent products carry the "New" mark. */
export const NEW_ARRIVALS_COUNT = 10;

/**
 * Number the catalogue in the order products were added (oldest = No. 001),
 * so a product keeps its number as new stock arrives.
 */
export const toCatalogue = (products: ApiProduct[]): Product[] => {
  const byAge = [...products].sort((a, b) => a.date - b.date);
  const numbers = new Map(byAge.map((product, index) => [product._id, index + 1]));
  const newest = new Set(byAge.slice(-NEW_ARRIVALS_COUNT).map((product) => product._id));

  return products.map((product) => ({
    ...product,
    no: numbers.get(product._id) ?? 0,
    isNew: newest.has(product._id),
  }));
};

export const newest = (products: Product[], count: number) =>
  [...products].sort((a, b) => b.date - a.date).slice(0, count);

export const bestsellers = (products: Product[], count: number) =>
  products.filter((product) => product.bestseller).slice(0, count);

/** Same category and type first, then the same category, never the product itself. */
export const relatedTo = (product: Product, products: Product[], count: number) => {
  const others = products.filter((candidate) => candidate._id !== product._id);
  const score = (candidate: Product) =>
    (candidate.category === product.category ? 2 : 0) +
    (candidate.subCategory === product.subCategory ? 1 : 0);
  return others
    .map((candidate) => ({ candidate, score: score(candidate) }))
    .filter(({ score: value }) => value >= 2)
    .sort((a, b) => b.score - a.score || b.candidate.date - a.candidate.date)
    .slice(0, count)
    .map(({ candidate }) => candidate);
};
