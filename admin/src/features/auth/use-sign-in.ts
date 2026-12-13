import { useMutation } from "@tanstack/react-query";
import { signIn, type Credentials } from "./api";
import { useSessionStore } from "./store";

export const useSignIn = () => {
  const start = useSessionStore((state) => state.signIn);
  return useMutation({
    mutationFn: signIn,
    onSuccess: ({ token }, { email }: Credentials) => start(token, email),
  });
};
