import { shortOrderId } from "@/lib/format";
import { toOrderStatus } from "./status";
import type { ApiOrder, Order, OrderItem } from "./types";

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const text = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

/**
 * v2 orders store item snapshots. Orders placed before v2 stored the raw cart map
 * (`{ productId: { size: qty } }`) inside the items array; flatten those so every
 * order renders the same way.
 */
export const normalizeItems = (items: unknown[]): OrderItem[] =>
  items.flatMap((item): OrderItem[] => {
    if (!isObject(item)) return [];
    if (typeof item.productId === "string" && typeof item.size === "string") {
      return [
        {
          productId: item.productId,
          name: text(item.name),
          image: text(item.image),
          price: typeof item.price === "number" ? item.price : undefined,
          size: item.size,
          quantity: Number(item.quantity) || 1,
        },
      ];
    }
    return Object.entries(item).flatMap(([productId, sizes]) =>
      isObject(sizes)
        ? Object.entries(sizes)
            .filter(([, quantity]) => Number(quantity) > 0)
            .map(([size, quantity]) => ({ productId, size, quantity: Number(quantity) }))
        : [],
    );
  });

/** v2 addresses split the name and street; legacy ones used streetAddress and contactNumber. */
export const normalizeAddress = (address: ApiOrder["address"]) => {
  const source = address ?? {};
  const name = [text(source.firstName), text(source.lastName)].filter(Boolean).join(" ");
  const street = text(source.street) ?? text(source.streetAddress);
  const region = [text(source.state), text(source.zipcode)].filter(Boolean).join(" ");
  const cityLine = [text(source.city), region].filter(Boolean).join(", ");
  return {
    name,
    lines: [street, cityLine, text(source.country)].filter((line): line is string => Boolean(line)),
    phone: text(source.phone) ?? text(source.contactNumber),
    email: text(source.email),
  };
};

export const normalizeOrder = (order: ApiOrder): Order => {
  const items = normalizeItems(Array.isArray(order.items) ? order.items : []);
  const shipping = order.shipping ?? 0;
  const discount = order.discount ?? 0;
  const address = normalizeAddress(order.address);
  return {
    id: order._id,
    number: shortOrderId(order._id),
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    amount: order.amount,
    subtotal: order.subtotal ?? order.amount - shipping + discount,
    discount,
    shipping,
    couponCode: text(order.couponCode),
    customer: {
      name: text(order.user?.name) ?? (address.name || "Unknown customer"),
      email: text(order.user?.email) ?? address.email,
    },
    address,
    rawStatus: order.status,
    status: toOrderStatus(order.status),
    history: order.statusHistory?.length
      ? order.statusHistory
      : [{ status: order.status, at: new Date(order.date).toISOString() }],
    paymentMethod: order.paymentMethod,
    paid: order.payment,
    date: order.date,
  };
};
