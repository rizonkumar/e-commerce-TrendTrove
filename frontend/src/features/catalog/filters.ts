import {
  CATEGORIES,
  SIZES,
  TYPES,
  type Category,
  type Product,
  type ProductType,
  type Size,
} from "./types";

export const SORTS = {
  featured: "Featured",
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  rating: "Top rated",
} as const;
export type Sort = keyof typeof SORTS;
export const SORT_OPTIONS = (Object.keys(SORTS) as Sort[]).map((value) => ({
  value,
  label: SORTS[value],
}));

export const PRICE_BANDS = {
  "under-1500": { label: "Under ₹1,500", min: 0, max: 1499 },
  "1500-2500": { label: "₹1,500 – ₹2,500", min: 1500, max: 2500 },
  "over-2500": { label: "Over ₹2,500", min: 2501, max: Number.POSITIVE_INFINITY },
} as const;
export type PriceBand = keyof typeof PRICE_BANDS;

export interface Filters {
  q: string;
  categories: Category[];
  types: ProductType[];
  sizes: Size[];
  price: PriceBand | null;
  sort: Sort;
}

export const EMPTY_FILTERS: Filters = {
  q: "",
  categories: [],
  types: [],
  sizes: [],
  price: null,
  sort: "featured",
};

const isOneOf =
  <T extends string>(allowed: readonly T[]) =>
  (value: string): value is T =>
    (allowed as readonly string[]).includes(value);

const readList = <T extends string>(params: URLSearchParams, key: string, allowed: readonly T[]) =>
  (params.get(key)?.split(",") ?? []).filter(isOneOf(allowed));

/** URL → filters. Unknown values are ignored, so shared links never break the page. */
export const parseFilters = (params: URLSearchParams): Filters => {
  const sort = params.get("sort") ?? "";
  const price = params.get("price") ?? "";
  return {
    q: params.get("q")?.trim() ?? "",
    categories: readList(params, "category", CATEGORIES),
    types: readList(params, "type", TYPES),
    sizes: readList(params, "size", SIZES),
    price: price in PRICE_BANDS ? (price as PriceBand) : null,
    sort: sort in SORTS ? (sort as Sort) : "featured",
  };
};

/** Filters → URL. Defaults are omitted to keep links short. */
export const serializeFilters = (filters: Filters) => {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.categories.length) params.set("category", filters.categories.join(","));
  if (filters.types.length) params.set("type", filters.types.join(","));
  if (filters.sizes.length) params.set("size", filters.sizes.join(","));
  if (filters.price) params.set("price", filters.price);
  if (filters.sort !== "featured") params.set("sort", filters.sort);
  return params;
};

export const countActiveFilters = (filters: Filters) =>
  filters.categories.length + filters.types.length + filters.sizes.length + (filters.price ? 1 : 0);

export const toggleValue = <T>(list: T[], value: T) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

const normalise = (text: string) => text.toLowerCase().normalize("NFKD");

/** Every word of the query must appear in the name, category or type. */
export const matchesQuery = (product: Product, query: string) => {
  const haystack = normalise(`${product.name} ${product.category} ${product.subCategory}`);
  return normalise(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
};

const comparators: Record<Sort, (a: Product, b: Product) => number> = {
  // Bestsellers first, then newest
  featured: (a, b) => Number(b.bestseller) - Number(a.bestseller) || b.date - a.date,
  newest: (a, b) => b.date - a.date,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  rating: (a, b) =>
    (b.ratingAverage ?? 0) - (a.ratingAverage ?? 0) || (b.ratingCount ?? 0) - (a.ratingCount ?? 0),
};

export const applyFilters = (products: Product[], filters: Filters) => {
  const band = filters.price ? PRICE_BANDS[filters.price] : null;
  return products
    .filter(
      (product) =>
        (!filters.q || matchesQuery(product, filters.q)) &&
        (!filters.categories.length || filters.categories.includes(product.category)) &&
        (!filters.types.length || filters.types.includes(product.subCategory)) &&
        (!filters.sizes.length || filters.sizes.some((size) => product.sizes.includes(size))) &&
        (!band || (product.price >= band.min && product.price <= band.max)),
    )
    .sort(comparators[filters.sort]);
};

const tally = (values: string[]) =>
  values.reduce<Record<string, number>>((counts, value) => {
    counts[value] = (counts[value] ?? 0) + 1;
    return counts;
  }, {});

/**
 * Standard faceting: each facet counts what you would get by picking that
 * value, so every other active filter applies but the facet's own does not.
 */
export const facetCounts = (products: Product[], filters: Filters) => ({
  categories: tally(applyFilters(products, { ...filters, categories: [] }).map((p) => p.category)),
  types: tally(applyFilters(products, { ...filters, types: [] }).map((p) => p.subCategory)),
});
