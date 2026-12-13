import { z } from "zod";
import { addToLine, isSizeKey, mergeCarts, setLine } from "../lib/cart.js";
import { readCart, updateCart } from "../lib/cart-store.js";
import { isObjectId } from "../lib/ids.js";

export const lineSchema = z.object({
  productId: z.string().refine(isObjectId, "Unknown product"),
  size: z.string().refine(isSizeKey, "Pick a valid size"),
  quantity: z.coerce.number().int().min(0).max(10),
});

// Guest carts come from local storage; malformed lines are dropped by compactCart
// rather than failing the whole merge.
export const cartMapSchema = z.record(
  z.string().min(1),
  z.record(z.string().min(1).max(5), z.coerce.number().int().min(0)),
);

export const mergeSchema = z.object({ guestCart: cartMapSchema.default({}) });

/** Apply a transform to the signed-in user's cart and respond with the result. */
const mutateCart = (transform) => async (req, res) => {
  const cartData = await updateCart(req.userId, (cart) => transform(cart, req.body));
  res.json({ success: true, cartData });
};

export const getCart = async (req, res) => {
  res.json({ success: true, cartData: (await readCart(req.userId)).cart });
};

export const addItem = mutateCart((cart, { productId, size, quantity }) =>
  addToLine(cart, productId, size, quantity),
);

export const setItem = mutateCart((cart, { productId, size, quantity }) =>
  setLine(cart, productId, size, quantity),
);

export const merge = mutateCart((cart, { guestCart }) => mergeCarts(cart, guestCart));

export const clearCart = mutateCart(() => ({}));
