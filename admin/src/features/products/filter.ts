import { compareText, directed, normalizeQuery, type Sort } from "@/lib/sort";
import type { Category, Product } from "./types";

export type CategoryFilter = "all" | Category;
export type ProductSortKey = "added" | "name" | "price" | "rating";

export interface ProductQuery {
  search: string;
  category: CategoryFilter;
  sort: Sort<ProductSortKey>;
}

export const DEFAULT_PRODUCT_SORT: Sort<ProductSortKey> = { key: "added", direction: "desc" };

const comparators: Record<ProductSortKey, (a: Product, b: Product) => number> = {
  added: (a, b) => a.date - b.date,
  name: (a, b) => compareText(a.name, b.name),
  price: (a, b) => a.price - b.price || compareText(a.name, b.name),
  rating: (a, b) =>
    (a.ratingAverage ?? 0) - (b.ratingAverage ?? 0) || (a.ratingCount ?? 0) - (b.ratingCount ?? 0),
};

/** "No. 014", "no 14" or "014" all find catalogue number 14. */
const catalogueQuery = (query: string) => {
  const digits = query.replace(/^no\.?\s*/, "");
  return /^\d+$/.test(digits) ? Number(digits) : null;
};

const matches = (product: Product, query: string) => {
  if (!query) return true;
  const no = catalogueQuery(query);
  return (
    product.no === no ||
    product.name.toLowerCase().includes(query) ||
    product.subCategory.toLowerCase().includes(query) ||
    product._id.toLowerCase().includes(query)
  );
};

/** Search by name, type, id or catalogue number; filter by category; sort. */
export const filterProducts = (
  products: readonly Product[],
  { search, category, sort }: ProductQuery,
) => {
  const query = normalizeQuery(search);
  return products
    .filter(
      (product) => (category === "all" || product.category === category) && matches(product, query),
    )
    .sort((a, b) => directed(comparators[sort.key](a, b), sort.direction));
};

export const countByCategory = (products: readonly Product[], search = "") => {
  const query = normalizeQuery(search);
  const counts: Record<CategoryFilter, number> = { all: 0, Men: 0, Women: 0, Kids: 0 };
  for (const product of products) {
    if (!matches(product, query)) continue;
    counts.all += 1;
    counts[product.category] += 1;
  }
  return counts;
};
