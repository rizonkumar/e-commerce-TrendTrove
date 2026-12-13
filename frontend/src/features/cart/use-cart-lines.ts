import { useMemo } from "react";
import { useProductMap } from "../catalog/queries";
import { subtotalOf, toCartLines } from "./lines";
import { useCartStore } from "./store";

/** The bag joined with catalogue data, plus its subtotal. */
export const useCartLines = () => {
  const cart = useCartStore((state) => state.cart);
  const { map, isPending, isError, error, refetch, isRefetching } = useProductMap();
  const lines = useMemo(() => toCartLines(cart, map), [cart, map]);
  const hasItems = Object.keys(cart).length > 0;
  return {
    lines,
    subtotal: subtotalOf(lines),
    hasItems,
    // Lines can only be shown once the catalogue is known
    isPending: hasItems && isPending,
    isError,
    error,
    refetch,
    isRefetching,
  };
};
