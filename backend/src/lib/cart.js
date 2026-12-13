/**
 * Cart data is stored as `{ [productId]: { [size]: quantity } }`.
 * These helpers are pure so controllers stay thin and the rules are testable.
 */

import { isObjectId } from "./ids.js";

export const MAX_QUANTITY_PER_LINE = 10;

/** Short alphanumeric size codes only, so a key can never be "$x" or "a.b". */
export const isSizeKey = (size) => /^[A-Za-z0-9]{1,5}$/.test(size);

const clampQuantity = (quantity) =>
  Math.max(0, Math.min(MAX_QUANTITY_PER_LINE, Math.trunc(quantity)));

/** Drop empty lines and malformed keys so the stored cart never carries zeros or junk. */
export const compactCart = (cart = {}) => {
  const result = {};
  for (const [productId, sizes] of Object.entries(cart ?? {})) {
    if (!isObjectId(productId) || typeof sizes !== "object") continue;
    for (const [size, quantity] of Object.entries(sizes ?? {})) {
      const clamped = clampQuantity(Number(quantity) || 0);
      if (isSizeKey(size) && clamped > 0) {
        result[productId] ??= {};
        result[productId][size] = clamped;
      }
    }
  }
  return result;
};

/** Set one line to an absolute quantity (0 removes it). */
export const setLine = (cart, productId, size, quantity) =>
  compactCart({
    ...cart,
    [productId]: { ...cart[productId], [size]: quantity },
  });

/** Add to one line. */
export const addToLine = (cart, productId, size, quantity) =>
  setLine(cart, productId, size, (cart[productId]?.[size] ?? 0) + quantity);

/** Merge a guest cart into a user's cart, summing quantities per line. */
export const mergeCarts = (userCart = {}, guestCart = {}) => {
  let merged = compactCart(userCart);
  for (const [productId, sizes] of Object.entries(guestCart)) {
    for (const [size, quantity] of Object.entries(sizes ?? {})) {
      merged = addToLine(merged, productId, size, Number(quantity) || 0);
    }
  }
  return merged;
};

/** Remove purchased `{ productId, size, quantity }` lines, keeping anything added since. */
export const subtractLines = (cart = {}, lines = []) => {
  let result = compactCart(cart);
  for (const { productId, size, quantity } of lines) {
    result = addToLine(result, String(productId), size, -(Number(quantity) || 0));
  }
  return result;
};

/** Flatten the cart into `{ productId, size, quantity }` lines. */
export const toLines = (cart = {}) =>
  Object.entries(compactCart(cart)).flatMap(([productId, sizes]) =>
    Object.entries(sizes).map(([size, quantity]) => ({ productId, size, quantity })),
  );
