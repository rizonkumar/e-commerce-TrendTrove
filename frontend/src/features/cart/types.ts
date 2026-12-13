import type { Product } from "../catalog/types";

/** `{ [productId]: { [size]: quantity } }`, the same shape the API stores. */
export type CartMap = Record<string, Record<string, number>>;

export interface CartLine {
  key: string;
  product: Product;
  size: string;
  quantity: number;
  lineTotal: number;
}
