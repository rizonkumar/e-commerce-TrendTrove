import { ProductGrid } from "@/components/product/ProductGrid";
import { plural } from "@/lib/format";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useProductMap } from "../catalog/queries";
import type { Product } from "../catalog/types";
import { useRecentlyViewedStore } from "./store";

/** Products the shopper looked at recently, excluding the one on screen. */
export const RecentlyViewed = ({
  excludeId,
  className,
}: {
  excludeId?: string;
  className?: string;
}) => {
  const ids = useRecentlyViewedStore((state) => state.ids);
  const { map } = useProductMap();
  const products = ids
    .filter((id) => id !== excludeId)
    .map((id) => map.get(id))
    .filter((product): product is Product => Boolean(product))
    .slice(0, 5);

  if (products.length === 0) return null;
  return (
    <section className={className}>
      <SectionHeading
        title="Recently viewed"
        caption={plural(products.length, "piece")}
        className="mb-8"
      />
      <ProductGrid products={products} cols={5} />
    </section>
  );
};
