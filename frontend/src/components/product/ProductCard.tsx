import { Link } from "react-router";
import type { Product } from "@/features/catalog/types";
import { cn } from "@/lib/cn";
import { formatCatalogueNo } from "@/lib/format";
import { Price } from "../ui/Price";
import { Rating } from "../ui/Rating";
import { ProductImage } from "./ProductImage";
import { WishlistButton } from "./WishlistButton";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  /** Larger caption for feature tiles. */
  size?: "default" | "feature";
  className?: string;
}

/**
 * The lookbook card: photo, then a caption line in mono (catalogue number,
 * category) and the name and price. The red mark flags new stock.
 */
export const ProductCard = ({
  product,
  priority,
  size = "default",
  className,
}: ProductCardProps) => {
  const secondImage = product.image[1];
  return (
    <article className={cn("group relative", className)}>
      <Link
        to={`/product/${product._id}`}
        className="block focus-visible:outline-offset-4"
        aria-label={`${product.name}, ${product.category} ${product.subCategory}`}
      >
        <div className="relative">
          <ProductImage src={product.image[0]} alt="" priority={priority} />
          {secondImage && (
            <ProductImage
              src={secondImage}
              alt=""
              frameClassName="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
          )}
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="caption flex min-w-0 items-center gap-2 whitespace-nowrap text-muted">
            {product.isNew && <span className="mark shrink-0" aria-label="New" role="img" />}
            {formatCatalogueNo(product.no)}
            {/* Two-up mobile cards have no room for the category; the name carries it. */}
            <span className="hidden truncate sm:inline">
              <span aria-hidden>/ </span>
              {product.category}
            </span>
          </p>
          {product.bestseller && (
            <p className="caption shrink-0 whitespace-nowrap text-muted">Bestseller</p>
          )}
        </div>
        <h3
          className={cn(
            "mt-1.5 line-clamp-2 text-pretty text-ink",
            size === "feature" ? "text-lg font-medium" : "text-sm",
          )}
        >
          {product.name}
        </h3>
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <Price amount={product.price} className={size === "feature" ? "text-base" : "text-sm"} />
          {Boolean(product.ratingCount) && (
            <Rating value={product.ratingAverage ?? 0} count={product.ratingCount} size={12} />
          )}
        </div>
      </Link>
      <WishlistButton
        productId={product._id}
        productName={product.name}
        className="absolute top-2 right-2 opacity-100 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100 sm:has-[[aria-pressed=true]]:opacity-100"
      />
    </article>
  );
};
