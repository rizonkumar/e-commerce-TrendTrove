import { create } from "zustand";
import { persist } from "zustand/middleware";
import { addToLine, countItems, setLine } from "./lines";
import type { CartMap } from "./types";

interface CartState {
  cart: CartMap;
  add: (productId: string, size: string, quantity: number) => void;
  set: (productId: string, size: string, quantity: number) => void;
  replace: (cart: CartMap) => void;
}

/**
 * The local copy of the bag. Guests keep it in localStorage; for signed-in
 * shoppers it mirrors the server cart (see ./actions.ts).
 */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      cart: {},
      add: (productId, size, quantity) =>
        set((state) => ({ cart: addToLine(state.cart, productId, size, quantity) })),
      set: (productId, size, quantity) =>
        set((state) => ({ cart: setLine(state.cart, productId, size, quantity) })),
      replace: (cart) => set({ cart }),
    }),
    { name: "tt-cart", version: 1 },
  ),
);

export const useCartCount = () => useCartStore((state) => countItems(state.cart));
