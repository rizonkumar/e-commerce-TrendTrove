import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SessionState {
  token: string | null;
  email: string | null;
  signIn: (token: string, email: string) => void;
  clear: () => void;
}

/** The admin session, persisted so a reload keeps you signed in. */
export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      token: null,
      email: null,
      signIn: (token, email) => set({ token, email }),
      clear: () => set({ token: null, email: null }),
    }),
    { name: "tt-admin-session", version: 1 },
  ),
);

export const useIsSignedIn = () => useSessionStore((state) => Boolean(state.token));
