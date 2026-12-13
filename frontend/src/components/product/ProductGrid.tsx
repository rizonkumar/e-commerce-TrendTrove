import type { Product } from "@/features/catalog/types";
import { cn } from "@/lib/cn";
import { LoadingRegion, Skeleton } from "../ui/Skeleton";
import { ProductCard } from "./ProductCard";

const columns = {
  3: "grid-cols-2 md:grid-cols-3",
  4: "grid-cols-2 lg:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
} as const;

type Columns = keyof typeof columns;

const gridClass = (cols: Columns, className?: string) =>
  cn("grid gap-x-4 gap-y-10 sm:gap-x-6", columns[cols], className);

interface ProductGridProps {
  products: Product[];
  cols?: Columns;
  priorityCount?: number;
  className?: string;
}

export const ProductGrid = ({
  products,
  cols = 4,
  priorityCount = 0,
  className,
}: ProductGridProps) => (
  <ul className={gridClass(cols, className)}>
    {products.map((product, index) => (
      <li key={product._id}>
        <ProductCard product={product} priority={index < priorityCount} />
      </li>
    ))}
  </ul>
);

export const ProductCardSkeleton = () => (
  <div>
    <Skeleton className="aspect-[13/15]" />
    <Skeleton className="mt-3 h-3 w-24" />
    <Skeleton className="mt-2.5 h-4 w-4/5" />
    <Skeleton className="mt-2 h-4 w-16" />
  </div>
);

export const ProductGridSkeleton = ({
  count = 8,
  cols = 4,
  className,
}: {
  count?: number;
  cols?: Columns;
  className?: string;
}) => (
  <LoadingRegion label="Loading products">
    <div className={gridClass(cols, className)}>
      {Array.from({ length: count }, (_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  </LoadingRegion>
);
