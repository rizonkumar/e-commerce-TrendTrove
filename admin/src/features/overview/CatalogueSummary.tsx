import { Link } from "react-router";
import type { Product } from "@/features/products/types";
import { CATEGORIES } from "@/features/products/types";
import { formatCount } from "@/lib/format";

/** Catalogue at a glance: size, bestsellers and the split by category. */
export const CatalogueSummary = ({ products }: { products: Product[] }) => {
  const bestsellers = products.filter((product) => product.bestseller).length;
  const rated = products.filter((product) => (product.ratingCount ?? 0) > 0);
  const averageRating = rated.length
    ? rated.reduce((sum, product) => sum + (product.ratingAverage ?? 0), 0) / rated.length
    : 0;
  const rows = [
    ...CATEGORIES.map((category) => ({
      label: category,
      value: formatCount(products.filter((product) => product.category === category).length),
      to: `/products?category=${category}`,
    })),
    { label: "Bestsellers", value: formatCount(bestsellers), to: "/products" },
    {
      label: "Average rating",
      value: rated.length ? `${averageRating.toFixed(1)} / 5` : "No reviews",
      to: "/products",
    },
  ];
  return (
    <dl className="divide-y divide-rule border-y border-rule">
      {rows.map((row) => (
        <div key={row.label} className="flex items-center justify-between gap-4 py-3 sm:px-2">
          <dt className="text-sm">
            <Link to={row.to} className="hover:underline">
              {row.label}
            </Link>
          </dt>
          <dd className="tabular font-mono text-sm">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
};
