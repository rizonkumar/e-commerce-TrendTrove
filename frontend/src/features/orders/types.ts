export const ORDER_STEPS = [
  "Order Placed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
] as const;
export const CANCELLABLE = ["Order Placed", "Processing"];

export type PaymentMethod = "COD" | "Stripe" | "Razorpay";

export interface Address {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
}

export interface OrderItem {
  productId: string;
  name?: string;
  image?: string;
  price?: number;
  size: string;
  quantity: number;
}

export interface ApiOrder {
  _id: string;
  items: unknown[];
  amount: number;
  subtotal?: number;
  discount?: number;
  shipping?: number;
  couponCode?: string;
  address: Record<string, string | undefined>;
  status: string;
  statusHistory?: { status: string; at: string }[];
  paymentMethod: PaymentMethod;
  payment: boolean;
  date: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  itemCount: number;
  amount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  couponCode?: string;
  address: { name: string; lines: string[]; phone?: string };
  status: string;
  history: { status: string; at: string }[];
  paymentMethod: PaymentMethod;
  paid: boolean;
  date: number;
  cancellable: boolean;
}
