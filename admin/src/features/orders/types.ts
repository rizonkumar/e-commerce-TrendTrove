export const ORDER_STATUSES = [
  "Order Placed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type PaymentMethod = "COD" | "Stripe" | "Razorpay";

/** An order as GET /api/order/allOrders returns it: v2 or a legacy pre-v2 document. */
export interface ApiOrder {
  _id: string;
  userId?: string;
  user?: { name?: string; email?: string } | null;
  items: unknown[];
  amount: number;
  subtotal?: number;
  discount?: number;
  shipping?: number;
  couponCode?: string;
  address?: Record<string, string | undefined> | null;
  status: string;
  statusHistory?: { status: string; at: string }[];
  paymentMethod: PaymentMethod;
  payment: boolean;
  date: number;
}

export interface OrderItem {
  productId: string;
  name?: string;
  image?: string;
  price?: number;
  size: string;
  quantity: number;
}

export interface Order {
  id: string;
  /** "#E48341" */
  number: string;
  items: OrderItem[];
  itemCount: number;
  amount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  couponCode?: string;
  customer: { name: string; email?: string };
  address: { name: string; lines: string[]; phone?: string; email?: string };
  /** The status as stored, which may be a legacy value such as "Payment Received". */
  rawStatus: string;
  /** The status on today's lifecycle: legacy values rank as "Order Placed". */
  status: OrderStatus;
  history: { status: string; at: string }[];
  paymentMethod: PaymentMethod;
  paid: boolean;
  date: number;
}
