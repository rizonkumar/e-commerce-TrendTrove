import { api } from "@/lib/api";
import type { ApiOrder, OrderStatus } from "./types";

export const fetchOrders = async () =>
  (await api.get<{ orders: ApiOrder[] }>("/order/allOrders")).data.orders;

export const updateOrderStatus = async (orderId: string, status: OrderStatus) =>
  (await api.put<{ order: ApiOrder; message: string }>("/order/updateStatus", { orderId, status }))
    .data;
