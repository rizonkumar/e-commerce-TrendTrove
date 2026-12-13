export const CATEGORIES = ["Men", "Women", "Kids"] as const;
export const SUB_CATEGORIES = ["Topwear", "Bottomwear", "Winterwear"] as const;
export const SIZES = ["S", "M", "L", "XL", "XXL"] as const;

export type Category = (typeof CATEGORIES)[number];
export type SubCategory = (typeof SUB_CATEGORIES)[number];
export type Size = (typeof SIZES)[number];

export interface ApiProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  /** Absolute Cloudinary URLs, or /static/... paths served by the API when seeded locally. */
  image: string[];
  category: Category;
  subCategory: SubCategory;
  sizes: string[];
  bestseller?: boolean;
  date: number;
  ratingAverage?: number;
  ratingCount?: number;
}

export interface Product extends ApiProduct {
  /** Catalogue number, as the storefront shows it: oldest product is No. 001. */
  no: number;
}
