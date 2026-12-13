import { useEffect } from "react";
import { refreshCart } from "../cart/actions";
import { fetchMe } from "./api";
import { useAuthStore } from "./store";

/**
 * When the app loads with a saved session, confirm the token is still valid
 * and adopt the account's saved bag. Fresh sign-ins merge the bag themselves
 * (see use-sign-in.ts), so this runs once, on mount. An expired token is
 * handled by the 401 interceptor.
 */
export const SessionSync = () => {
  useEffect(() => {
    if (!useAuthStore.getState().token) return;
    fetchMe()
      .then(useAuthStore.getState().setUser)
      .then(refreshCart)
      .catch(() => {
        /* handled by the session interceptor */
      });
  }, []);

  return null;
};
