import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { fetchProducts } from "./api";
import { toCatalogue } from "./catalog";

export const productKeys = {
  all: ["products"] as const,
};

/**
 * The whole catalogue in one request. It is small (dozens of items), so pages
 * filter, sort and look up products locally instead of making a call each.
 */
export const useCatalogue = () =>
  useQuery({
    queryKey: productKeys.all,
    queryFn: fetchProducts,
    select: toCatalogue,
    staleTime: 5 * 60_000,
  });

export const useProduct = (productId: string | undefined) => {
  const query = useCatalogue();
  const product = useMemo(
    () => query.data?.find((item) => item._id === productId),
    [query.data, productId],
  );
  return { ...query, product };
};

/** Lookup map for joining cart lines, wishlist ids and recently viewed ids. */
export const useProductMap = () => {
  const query = useCatalogue();
  const map = useMemo(
    () => new Map((query.data ?? []).map((product) => [product._id, product])),
    [query.data],
  );
  return { ...query, map };
};
