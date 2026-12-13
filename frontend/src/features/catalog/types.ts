export const CATEGORIES = ["Women", "Men", "Kids"] as const;
export const TYPES = ["Topwear", "Bottomwear", "Winterwear"] as const;
export const SIZES = ["S", "M", "L", "XL", "XXL"] as const;

export type Category = (typeof CATEGORIES)[number];
export type ProductType = (typeof TYPES)[number];
export type Size = (typeof SIZES)[number];

export interface ApiProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string[];
  category: Category;
  subCategory: ProductType;
  sizes: Size[];
  bestseller: boolean;
  date: number;
  ratingAverage?: number;
  ratingCount?: number;
}

/** A product as the storefront uses it, with its lookbook catalogue number. */
export interface Product extends ApiProduct {
  no: number;
  isNew: boolean;
}
