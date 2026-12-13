import { api } from "@/lib/api";
import type { CartMap } from "../cart/types";
import type { Address, ApiOrder, PaymentMethod } from "./types";

export interface QuoteItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  size: string;
  quantity: number;
}

export interface Quote {
  items: QuoteItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  coupon: { code: string; label: string } | null;
  couponError: string | null;
  freeShippingThreshold: number;
}

export interface StoreConfig {
  payments: { cod: boolean; stripe: boolean; razorpay: boolean; razorpayKeyId: string | null };
  coupons: { code: string; label: string }[];
}

export interface RazorpayCheckout {
  keyId: string;
  orderId: string;
  amount: number;
  currency: string;
}

export interface PlaceOrderResponse {
  order: ApiOrder;
  redirectUrl?: string;
  razorpay?: RazorpayCheckout;
}

export const fetchConfig = async () => (await api.get<StoreConfig>("/config")).data;

export const fetchQuote = async (couponCode?: string, cart?: CartMap) =>
  (await api.post<Quote>("/order/quote", { couponCode: couponCode || undefined, cart })).data;

export const placeOrder = async (input: {
  address: Address;
  paymentMethod: PaymentMethod;
  couponCode?: string;
}) => (await api.post<PlaceOrderResponse>("/order", input)).data;

export const fetchMyOrders = async () =>
  (await api.get<{ orders: ApiOrder[] }>("/order/mine")).data.orders;

export const fetchOrder = async (orderId: string) =>
  (await api.get<{ order: ApiOrder }>(`/order/${orderId}`)).data.order;

export const cancelOrder = async (orderId: string) =>
  (await api.post<{ order: ApiOrder; message: string }>(`/order/${orderId}/cancel`)).data;

export const verifyStripe = async (orderId: string, sessionId: string) =>
  (await api.post<{ order: ApiOrder }>(`/order/${orderId}/verify/stripe`, { sessionId })).data;

export const verifyRazorpay = async (
  orderId: string,
  payload: { razorpayOrderId: string; razorpayPaymentId: string; signature: string },
) => (await api.post<{ order: ApiOrder }>(`/order/${orderId}/verify/razorpay`, payload)).data;
