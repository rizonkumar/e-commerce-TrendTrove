import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryClient } from "@/lib/query-client";
import { mergeGuestCart } from "../cart/actions";
import { register, signIn, type Credentials } from "./api";
import { useAuthStore } from "./store";
import type { SessionResponse } from "./types";

type Input =
  ({ mode: "signin" } & Credentials) | ({ mode: "register"; name: string } & Credentials);

/** Sign in or register, then fold the guest bag into the account's bag. */
export const useSignIn = () =>
  useMutation({
    mutationFn: ({ mode, ...input }: Input): Promise<SessionResponse> =>
      mode === "signin" ? signIn(input) : register(input as Credentials & { name: string }),
    onSuccess: async ({ token, user, message }) => {
      useAuthStore.getState().setSession(token, user);
      try {
        await mergeGuestCart();
      } catch {
        toast.error("We couldn't bring over the items in your bag");
      }
      await queryClient.invalidateQueries({ queryKey: ["reviews"] });
      toast.success(message);
    },
  });
