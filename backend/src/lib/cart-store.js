import { conflict, notFound } from "./http-error.js";
import { compactCart } from "./cart.js";
import { User } from "../models/user.model.js";

/**
 * Carts live on the user document. Writes are compare-and-swap on `__v`, so two
 * requests editing the same cart at once can't overwrite each other's change.
 */
export const readCart = async (userId) => {
  const user = await User.findById(userId).select("cartData __v").lean();
  if (!user) throw notFound("Account not found");
  return { cart: compactCart(user.cartData), version: user.__v ?? null };
};

/** Save `cart` only if nothing changed since `version` was read. Returns whether it was saved. */
export const writeCart = async (userId, version, cart) => {
  const { modifiedCount } = await User.updateOne(
    { _id: userId, __v: version },
    { $set: { cartData: cart }, $inc: { __v: 1 } },
  );
  return modifiedCount === 1;
};

const MAX_ATTEMPTS = 5;

/** Read, transform and save the cart, retrying when a concurrent write wins. */
export const updateCart = async (userId, transform) => {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const { cart, version } = await readCart(userId);
    const next = transform(cart);
    if (await writeCart(userId, version, next)) return next;
  }
  throw conflict("Your bag is being updated elsewhere. Please try again");
};
