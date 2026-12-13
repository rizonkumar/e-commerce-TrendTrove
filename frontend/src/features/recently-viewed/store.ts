import { create } from "zustand";
import { persist } from "zustand/middleware";

const LIMIT = 8;

interface RecentlyViewedState {
  ids: string[];
  track: (productId: string) => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      ids: [],
      track: (productId) =>
        set((state) => ({
          ids: [productId, ...state.ids.filter((id) => id !== productId)].slice(0, LIMIT),
        })),
    }),
    { name: "tt-recently-viewed", version: 1 },
  ),
);
