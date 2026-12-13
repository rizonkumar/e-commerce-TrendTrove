import { toast } from "sonner";
import { api, getStatus } from "@/lib/api";
import { queryClient } from "@/lib/query-client";
import { useCartStore } from "../cart/store";
import { useAuthStore } from "./store";

/** Attach the bearer token and end the session cleanly when the API rejects it. */
export const installSessionInterceptors = () => {
  api.interceptors.request.use((config) => {
    const { token } = useAuthStore.getState();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  api.interceptors.response.use(undefined, (error: unknown) => {
    const hadToken = Boolean(useAuthStore.getState().token);
    if (hadToken && getStatus(error) === 401) {
      endSession();
      toast.error("Your session has ended. Please sign in again");
    }
    return Promise.reject(error);
  });
};

/** Sign out locally: forget the token, the cart copy and any per-user cached data. */
export const endSession = () => {
  useAuthStore.getState().clear();
  useCartStore.getState().replace({});
  queryClient.removeQueries({ queryKey: ["orders"] });
  queryClient.removeQueries({ queryKey: ["quote"] });
};
