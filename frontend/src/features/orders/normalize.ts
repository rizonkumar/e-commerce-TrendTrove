import { CANCELLABLE, type ApiOrder, type Order, type OrderItem } from "./types";

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/**
 * v2 orders store item snapshots. Orders placed before v2 stored the raw cart
 * map (`{ productId: { size: qty } }`) inside the items array; flatten those
 * so every order renders the same way.
 */
export const normalizeItems = (items: unknown[]): OrderItem[] =>
  items.flatMap((item): OrderItem[] => {
    if (!isObject(item)) return [];
    if (typeof item.productId === "string" && typeof item.size === "string") {
      return [
        {
          productId: item.productId,
          name: typeof item.name === "string" ? item.name : undefined,
          image: typeof item.image === "string" ? item.image : undefined,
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

const formatAddress = (address: ApiOrder["address"]) => {
  const name = [address.firstName, address.lastName].filter(Boolean).join(" ");
  const street = address.street ?? address.streetAddress;
  const cityLine = [address.city, [address.state, address.zipcode].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(", ");
  return {
    name,
    lines: [street, cityLine, address.country].filter((line): line is string => Boolean(line)),
    phone: address.phone ?? address.contactNumber,
  };
};

export const normalizeOrder = (order: ApiOrder): Order => {
  const items = normalizeItems(order.items);
  const shipping = order.shipping ?? 0;
  const discount = order.discount ?? 0;
  return {
    id: order._id,
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    amount: order.amount,
    subtotal: order.subtotal ?? order.amount - shipping + discount,
    discount,
    shipping,
    couponCode: order.couponCode,
    address: formatAddress(order.address ?? {}),
    status: order.status,
    history: order.statusHistory?.length
      ? order.statusHistory
      : [{ status: order.status, at: new Date(order.date).toISOString() }],
    paymentMethod: order.paymentMethod,
    paid: order.payment,
    date: order.date,
    cancellable: CANCELLABLE.includes(order.status),
  };
};
