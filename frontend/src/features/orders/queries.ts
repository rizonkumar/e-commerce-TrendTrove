import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cancelOrder, fetchMyOrders, fetchOrder } from "./api";
import { normalizeOrder } from "./normalize";

export const orderKeys = {
  all: ["orders"] as const,
  detail: (orderId: string) => ["orders", orderId] as const,
};

export const useMyOrders = () =>
  useQuery({
    queryKey: orderKeys.all,
    queryFn: fetchMyOrders,
    select: (orders) => orders.map(normalizeOrder),
  });

export const useOrder = (orderId: string) =>
  useQuery({
    queryKey: orderKeys.detail(orderId),
    queryFn: () => fetchOrder(orderId),
    select: normalizeOrder,
  });

export const useCancelOrder = (orderId: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => cancelOrder(orderId),
    onSuccess: () => client.invalidateQueries({ queryKey: orderKeys.all }),
  });
};
