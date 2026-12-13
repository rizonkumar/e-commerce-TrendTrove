import { toast } from "sonner";
import { api, getStatus } from "@/lib/api";
import { queryClient } from "@/lib/query-client";
import { useSessionStore } from "./store";

/** Sign out locally and drop every cached admin response. */
export const endSession = () => {
  useSessionStore.getState().clear();
  queryClient.clear();
};

/** Attach the bearer token, and end the session when the API rejects it. */
export const installSessionInterceptors = () => {
  api.interceptors.request.use((config) => {
    const { token } = useSessionStore.getState();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  api.interceptors.response.use(undefined, (error: unknown) => {
    const status = getStatus(error);
    if (useSessionStore.getState().token && (status === 401 || status === 403)) {
      endSession();
      toast.error("Your session has ended. Please sign in again");
    }
    return Promise.reject(error);
  });
};
