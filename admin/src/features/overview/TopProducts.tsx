import { ProductThumb } from "@/components/ui/ProductThumb";
import { formatPrice, plural } from "@/lib/format";
import type { TopProduct } from "./kpis";

export const TopProducts = ({ products }: { products: TopProduct[] }) => (
  <ol className="divide-y divide-rule border-y border-rule">
    {products.map((product, index) => (
      <li key={product.productId} className="flex items-center gap-4 py-3 sm:px-2">
        <span className="caption tabular w-6 shrink-0 text-muted">
          {String(index + 1).padStart(2, "0")}
        </span>
        <ProductThumb src={product.image} className="w-10" />
        <span className="min-w-0 flex-1">
          <span className="line-clamp-1 text-sm">
            {product.name ?? "Item no longer in the catalogue"}
          </span>
          <span className="caption text-muted">{plural(product.units, "unit")}</span>
        </span>
        <span className="tabular shrink-0 font-mono text-sm">{formatPrice(product.revenue)}</span>
      </li>
    ))}
  </ol>
);
