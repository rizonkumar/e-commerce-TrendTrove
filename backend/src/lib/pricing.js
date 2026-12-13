/**
 * Server-authoritative pricing. The client shows a quote from these same rules
 * (GET /api/order/quote) but never sends an amount we trust.
 * All amounts are whole rupees.
 */
export const SHIPPING_FEE = 99;
export const FREE_SHIPPING_THRESHOLD = 2999;

/** @typedef {{ code: string, label: string, minSubtotal: number, discount: (subtotal: number) => number, freeShipping?: boolean, firstOrderOnly?: boolean }} Coupon */

/** @type {Record<string, Coupon>} */
export const COUPONS = {
  WELCOME10: {
    code: "WELCOME10",
    label: "10% off your first order",
    minSubtotal: 0,
    discount: (subtotal) => Math.round(subtotal * 0.1),
    firstOrderOnly: true,
  },
  TROVE500: {
    code: "TROVE500",
    label: "₹500 off orders over ₹4,999",
    minSubtotal: 4999,
    discount: () => 500,
  },
  FREESHIP: {
    code: "FREESHIP",
    label: "Free shipping",
    minSubtotal: 0,
    discount: () => 0,
    freeShipping: true,
  },
};

/**
 * @typedef {{ hasOrdered?: boolean }} CouponContext Facts about the shopper; guests count as first-time
 */

/**
 * @param {string | undefined} code
 * @param {number} subtotal
 * @param {CouponContext} [context]
 * @returns {{ coupon?: Coupon, error?: string }}
 */
export const resolveCoupon = (code, subtotal, { hasOrdered = false } = {}) => {
  if (!code) return {};
  const coupon = COUPONS[code.trim().toUpperCase()];
  if (!coupon) return { error: "That code isn't valid" };
  if (coupon.firstOrderOnly && hasOrdered) return { error: `${coupon.code} is for your first order only` };
  if (subtotal < coupon.minSubtotal) {
    return {
      error: `${coupon.code} needs a subtotal of ₹${coupon.minSubtotal.toLocaleString("en-IN")} or more`,
    };
  }
  return { coupon };
};

/**
 * @param {number} subtotal
 * @param {string} [couponCode]
 * @param {CouponContext} [context]
 */
export const priceOrder = (subtotal, couponCode, context) => {
  const { coupon, error } = resolveCoupon(couponCode, subtotal, context);
  const discount = coupon ? Math.min(coupon.discount(subtotal), subtotal) : 0;
  const qualifiesForFreeShipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD || Boolean(coupon?.freeShipping);
  const shipping = qualifiesForFreeShipping ? 0 : SHIPPING_FEE;

  return {
    subtotal,
    discount,
    shipping,
    total: subtotal - discount + shipping,
    coupon: coupon ? { code: coupon.code, label: coupon.label } : null,
    couponError: error ?? null,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  };
};
