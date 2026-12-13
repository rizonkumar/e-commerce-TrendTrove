import { ProductThumb } from "@/components/ui/ProductThumb";
import type { Product } from "@/features/products/types";
import { formatPrice } from "@/lib/format";
import type { OrderItem } from "./types";

/** Ordered items. Legacy orders have no snapshot, so fall back to the current catalogue. */
export const OrderItems = ({
  items,
  catalogue,
}: {
  items: OrderItem[];
  catalogue: ReadonlyMap<string, Product>;
}) => (
  <ul className="divide-y divide-rule border-y border-rule">
    {items.map((item) => {
      const product = catalogue.get(item.productId);
      const name = item.name ?? product?.name ?? "Item no longer in the catalogue";
      const price = item.price ?? product?.price;
      return (
        <li key={`${item.productId}-${item.size}`} className="flex items-center gap-4 py-3">
          <ProductThumb src={item.image ?? product?.image[0]} alt="" className="w-12" />
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-sm">{name}</p>
            <p className="caption text-muted">
              Size {item.size} · Qty {item.quantity}
              {price !== undefined && item.quantity > 1 && ` · ${formatPrice(price)} each`}
            </p>
          </div>
          <span className="tabular shrink-0 font-mono text-sm">
            {price === undefined ? "—" : formatPrice(price * item.quantity)}
          </span>
        </li>
      );
    })}
  </ul>
);
