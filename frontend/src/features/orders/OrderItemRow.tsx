import { Link } from "react-router";
import { ProductImage } from "@/components/product/ProductImage";
import { Price } from "@/components/ui/Price";
import type { Product } from "../catalog/types";
import type { OrderItem } from "./types";

/** An ordered item. Older orders lack a snapshot, so fall back to the catalogue. */
export const OrderItemRow = ({ item, product }: { item: OrderItem; product?: Product }) => {
  const name = item.name ?? product?.name ?? "Item no longer in the catalogue";
  const image = item.image ?? product?.image[0];
  const price = item.price ?? product?.price;
  return (
    <li className="flex items-center gap-4 py-4">
      <Link to={`/product/${item.productId}`} className="w-16 shrink-0">
        <ProductImage src={image} alt={name} />
      </Link>
      <div className="min-w-0 flex-1">
        <Link to={`/product/${item.productId}`} className="line-clamp-2 text-sm hover:underline">
          {name}
        </Link>
        <p className="caption text-muted">
          Size {item.size} · Qty {item.quantity}
        </p>
      </div>
      {price !== undefined && <Price amount={price * item.quantity} className="text-sm" />}
    </li>
  );
};
