/**
 * Mirrors the API's pricing rules (backend/src/lib/pricing.js) for instant
 * feedback in the bag. The checkout total always comes from the API quote.
 */
export const SHIPPING_FEE = 99;
export const FREE_SHIPPING_THRESHOLD = 2999;

export const estimateShipping = (subtotal: number) =>
  subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
