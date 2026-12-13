import { toast } from "sonner";
import { api, getErrorMessage } from "@/lib/api";
import { queryClient } from "@/lib/query-client";
import { getToken } from "../auth/store";
import { useCartStore } from "./store";
import type { CartMap } from "./types";

interface CartResponse {
  cartData: CartMap;
}

const invalidateQuote = () => queryClient.invalidateQueries({ queryKey: ["quote"] });

/**
 * Apply a change locally first (instant UI), then persist it for signed-in
 * shoppers and adopt the server's copy. On failure, roll back and say so.
 */
const syncChange = async (applyLocally: () => void, persist: () => Promise<CartResponse>) => {
  const store = useCartStore.getState();
  const previous = store.cart;
  applyLocally();
  if (!getToken()) {
    void invalidateQuote();
    return true;
  }
  try {
    store.replace((await persist()).cartData);
    void invalidateQuote();
    return true;
  } catch (error) {
    store.replace(previous);
    toast.error(getErrorMessage(error, "We couldn't update your bag"));
    return false;
  }
};

export const addToCart = (productId: string, size: string, quantity = 1) =>
  syncChange(
    () => useCartStore.getState().add(productId, size, quantity),
    async () => (await api.post<CartResponse>("/cart/items", { productId, size, quantity })).data,
  );

export const setCartQuantity = (productId: string, size: string, quantity: number) =>
  syncChange(
    () => useCartStore.getState().set(productId, size, quantity),
    async () => (await api.put<CartResponse>("/cart/items", { productId, size, quantity })).data,
  );

export const removeFromCart = (productId: string, size: string) =>
  setCartQuantity(productId, size, 0);

/** After sign-in: fold the guest bag into the account's bag and adopt the result. */
export const mergeGuestCart = async () => {
  const guestCart = useCartStore.getState().cart;
  const { data } = await api.post<CartResponse>("/cart/merge", { guestCart });
  useCartStore.getState().replace(data.cartData);
};

/** Refresh the local copy from the server (e.g. after an order empties the bag). */
export const refreshCart = async () => {
  if (!getToken()) return;
  const { data } = await api.get<CartResponse>("/cart");
  useCartStore.getState().replace(data.cartData);
};
