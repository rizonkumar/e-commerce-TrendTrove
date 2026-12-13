import { useQuery } from "@tanstack/react-query";
import { fetchMyOrders } from "../orders/api";
import { orderKeys } from "../orders/queries";
import type { ApiOrder } from "../orders/types";
import { addressSchema, type AddressValues } from "./schema";

/**
 * The address from the shopper's most recent order that still passes today's
 * rules, so returning shoppers don't type it again. Legacy orders used
 * `streetAddress`/`contactNumber`.
 */
export const lastUsedAddress = (orders: ApiOrder[]): AddressValues | null => {
  const latest = [...orders].sort((a, b) => b.date - a.date);
  for (const { address } of latest) {
    const parsed = addressSchema.safeParse({
      ...address,
      street: address.street ?? address.streetAddress,
      phone: address.phone ?? address.contactNumber,
    });
    if (parsed.success) return parsed.data;
  }
  return null;
};

/** Shares the orders cache with the orders pages; only the selection differs. */
export const useLastUsedAddress = (enabled: boolean) =>
  useQuery({
    queryKey: orderKeys.all,
    queryFn: fetchMyOrders,
    select: lastUsedAddress,
    enabled,
  });
