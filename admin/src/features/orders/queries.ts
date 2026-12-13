import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchOrders, updateOrderStatus } from "./api";
import { normalizeOrder } from "./normalize";
import type { ApiOrder, OrderStatus } from "./types";

export const orderKeys = { all: ["orders"] as const };

export const useOrders = () =>
  useQuery({
    queryKey: orderKeys.all,
    queryFn: fetchOrders,
    select: (orders) => orders.map(normalizeOrder),
  });

/**
 * No optimistic update: the cached order is replaced with the server's copy. The update
 * response isn't populated with the customer, so keep the one already loaded.
 */
export const useUpdateOrderStatus = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: OrderStatus }) =>
      updateOrderStatus(orderId, status),
    onSuccess: ({ order: updated }) => {
      client.setQueryData<ApiOrder[]>(orderKeys.all, (orders) =>
        orders?.map((order) =>
          order._id === updated._id ? { ...updated, user: updated.user ?? order.user } : order,
        ),
      );
    },
  });
};
