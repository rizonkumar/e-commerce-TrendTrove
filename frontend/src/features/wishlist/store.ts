import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistState {
  ids: string[];
  toggle: (productId: string) => boolean;
  remove: (productId: string) => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      /** Returns true when the product was added. */
      toggle: (productId) => {
        const saved = get().ids.includes(productId);
        set({
          ids: saved ? get().ids.filter((id) => id !== productId) : [productId, ...get().ids],
        });
        return !saved;
      },
      remove: (productId) => set({ ids: get().ids.filter((id) => id !== productId) }),
    }),
    { name: "tt-wishlist", version: 1 },
  ),
);

export const useIsSaved = (productId: string) =>
  useWishlistStore((state) => state.ids.includes(productId));
