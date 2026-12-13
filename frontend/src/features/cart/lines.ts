import type { Product } from "../catalog/types";
import type { CartLine, CartMap } from "./types";

export const MAX_QUANTITY = 10;

export const clampQuantity = (quantity: number) =>
  Math.max(0, Math.min(MAX_QUANTITY, Math.trunc(quantity)));

const without = <T extends object>(record: T, key: string): T =>
  Object.fromEntries(Object.entries(record).filter(([entryKey]) => entryKey !== key)) as T;

/** Set one line to an absolute quantity; 0 removes it. Returns a new map. */
export const setLine = (
  cart: CartMap,
  productId: string,
  size: string,
  quantity: number,
): CartMap => {
  const clamped = clampQuantity(quantity);
  const current = cart[productId] ?? {};
  const sizes = clamped > 0 ? { ...current, [size]: clamped } : without(current, size);
  return Object.keys(sizes).length > 0 ? { ...cart, [productId]: sizes } : without(cart, productId);
};

export const addToLine = (cart: CartMap, productId: string, size: string, quantity: number) =>
  setLine(cart, productId, size, (cart[productId]?.[size] ?? 0) + quantity);

export const countItems = (cart: CartMap) =>
  Object.values(cart).reduce(
    (sum, sizes) => sum + Object.values(sizes).reduce((inner, quantity) => inner + quantity, 0),
    0,
  );

/** Join the cart with catalogue data. Lines for products no longer sold are dropped. */
export const toCartLines = (cart: CartMap, products: Map<string, Product>): CartLine[] =>
  Object.entries(cart).flatMap(([productId, sizes]) => {
    const product = products.get(productId);
    if (!product) return [];
    return Object.entries(sizes)
      .filter(([, quantity]) => quantity > 0)
      .map(([size, quantity]) => ({
        key: `${productId}:${size}`,
        product,
        size,
        quantity,
        lineTotal: product.price * quantity,
      }));
  });

export const subtotalOf = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + line.lineTotal, 0);
