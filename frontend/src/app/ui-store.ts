import { create } from "zustand";

type Overlay = "cart" | "search" | "menu" | null;

interface UiState {
  overlay: Overlay;
  open: (overlay: Exclude<Overlay, null>) => void;
  close: () => void;
}

/** Only one overlay (bag, search, mobile menu) is open at a time. */
export const useUiStore = create<UiState>()((set) => ({
  overlay: null,
  open: (overlay) => set({ overlay }),
  close: () => set({ overlay: null }),
}));
