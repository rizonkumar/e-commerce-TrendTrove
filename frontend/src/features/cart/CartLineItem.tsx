import { Delete02Icon } from "@hugeicons/core-free-icons";
import { Link } from "react-router";
import { ProductImage } from "@/components/product/ProductImage";
import { IconButton } from "@/components/ui/IconButton";
import { Price } from "@/components/ui/Price";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { formatCatalogueNo } from "@/lib/format";
import { removeFromCart, setCartQuantity } from "./actions";
import { MAX_QUANTITY } from "./lines";
import type { CartLine } from "./types";

interface CartLineItemProps {
  line: CartLine;
  onNavigate?: () => void;
  size?: "compact" | "full";
}

export const CartLineItem = ({ line, onNavigate, size = "compact" }: CartLineItemProps) => {
  const { product } = line;
  const href = `/product/${product._id}`;
  return (
    <li className="flex gap-4 py-5">
      <Link
        to={href}
        onClick={onNavigate}
        className={size === "full" ? "w-24 shrink-0 sm:w-32" : "w-20 shrink-0"}
      >
        <ProductImage src={product.image[0]} alt={product.name} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="caption text-muted">{formatCatalogueNo(product.no)}</p>
            <Link to={href} onClick={onNavigate} className="line-clamp-2 text-sm hover:underline">
              {product.name}
            </Link>
            <p className="caption text-muted">Size {line.size}</p>
          </div>
          <Price amount={line.lineTotal} className="text-sm" />
        </div>
        <div className="mt-auto flex items-center justify-between pt-3">
          <QuantityStepper
            size="sm"
            label={`Quantity of ${product.name}, size ${line.size}`}
            value={line.quantity}
            min={1}
            max={MAX_QUANTITY}
            onChange={(quantity) => void setCartQuantity(product._id, line.size, quantity)}
          />
          <IconButton
            icon={Delete02Icon}
            size={18}
            label={`Remove ${product.name}, size ${line.size}`}
            className="text-muted hover:text-ink"
            onClick={() => void removeFromCart(product._id, line.size)}
          />
        </div>
      </div>
    </li>
  );
};
