import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCartStore } from "../cart/store";
import { fetchConfig, fetchQuote } from "../orders/api";
import { useIsSignedIn } from "../auth/store";

export const useStoreConfig = () =>
  useQuery({ queryKey: ["config"], queryFn: fetchConfig, staleTime: 10 * 60_000 });

/**
 * Server-priced totals for the bag. Signed-in shoppers are quoted from their
 * saved bag; the local copy is part of the key so changes re-quote.
 */
export const useQuote = (couponCode: string) => {
  const signedIn = useIsSignedIn();
  const cart = useCartStore((state) => state.cart);
  return useQuery({
    queryKey: ["quote", couponCode, cart, signedIn],
    queryFn: () => fetchQuote(couponCode, signedIn ? undefined : cart),
    placeholderData: keepPreviousData,
  });
};
