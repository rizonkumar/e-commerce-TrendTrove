import { Delete02Icon, Edit02Icon, StarIcon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { ProductThumb } from "@/components/ui/ProductThumb";
import { SortableTH, Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { formatDate, formatPrice } from "@/lib/format";
import { toggleSort, type Sort } from "@/lib/sort";
import { formatCatalogueNo } from "./catalogue";
import type { ProductSortKey } from "./filter";
import type { Product } from "./types";

interface ProductListProps {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

const Rating = ({ product }: { product: Product }) =>
  product.ratingCount ? (
    <span className="tabular inline-flex items-center gap-1.5 font-mono text-sm">
      <Icon icon={StarIcon} size={14} className="fill-current" />
      {(product.ratingAverage ?? 0).toFixed(1)}
      <span className="text-muted">({product.ratingCount})</span>
      <span className="sr-only">reviews</span>
    </span>
  ) : (
    <span className="caption text-muted">No reviews</span>
  );

const Sizes = ({ sizes }: { sizes: string[] }) => (
  <span className="caption tracking-normal text-muted">{sizes.join(" · ")}</span>
);

const Actions = ({
  product,
  onEdit,
  onDelete,
  vertical,
}: { product: Product; vertical?: boolean } & Omit<ProductListProps, "products">) => (
  <div className={vertical ? "flex flex-col gap-0.5" : "flex items-center justify-end gap-0.5"}>
    <IconButton
      icon={Edit02Icon}
      label={`Edit ${product.name}`}
      size={18}
      tooltipAlign="end"
      onClick={() => onEdit(product)}
    />
    <IconButton
      icon={Delete02Icon}
      label={`Delete ${product.name}`}
      size={18}
      tone="danger"
      tooltipAlign="end"
      onClick={() => onDelete(product)}
    />
  </div>
);

interface ProductsTableProps extends ProductListProps {
  sort: Sort<ProductSortKey>;
  onSort: (sort: Sort<ProductSortKey>) => void;
}

export const ProductsTable = ({ products, onEdit, onDelete, sort, onSort }: ProductsTableProps) => {
  const sortable = (key: ProductSortKey, initial: "asc" | "desc") => ({
    direction: sort.key === key ? sort.direction : undefined,
    onSort: () => onSort(toggleSort(sort, key, initial)),
  });
  return (
    <Table aria-label="Products">
      <THead>
        <tr>
          <SortableTH {...sortable("name", "asc")}>Product</SortableTH>
          <TH>Category</TH>
          <SortableTH {...sortable("price", "desc")} align="right" className="text-right">
            Price
          </SortableTH>
          <TH>Sizes</TH>
          <SortableTH {...sortable("rating", "desc")}>Rating</SortableTH>
          <SortableTH {...sortable("added", "desc")}>Added</SortableTH>
          <TH>
            <span className="sr-only">Actions</span>
          </TH>
        </tr>
      </THead>
      <TBody>
        {products.map((product) => (
          <TR key={product._id}>
            <TD className="py-2.5">
              <div className="flex min-w-64 items-center gap-3">
                <ProductThumb src={product.image[0]} className="w-10" />
                <div className="min-w-0">
                  <p className="caption flex items-center gap-2 text-muted">
                    {formatCatalogueNo(product.no)}
                    {product.bestseller && (
                      <Badge tone="accent" className="text-ink">
                        Bestseller
                      </Badge>
                    )}
                  </p>
                  <p className="line-clamp-1 max-w-80">{product.name}</p>
                </div>
              </div>
            </TD>
            <TD className="whitespace-nowrap">
              {product.category}
              <span className="block text-xs text-muted">{product.subCategory}</span>
            </TD>
            <TD className="tabular text-right font-mono whitespace-nowrap">
              {formatPrice(product.price)}
            </TD>
            <TD className="whitespace-nowrap">
              <Sizes sizes={product.sizes} />
            </TD>
            <TD className="whitespace-nowrap">
              <Rating product={product} />
            </TD>
            <TD className="tabular whitespace-nowrap text-muted">{formatDate(product.date)}</TD>
            <TD className="w-24 py-1.5">
              <Actions product={product} onEdit={onEdit} onDelete={onDelete} />
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
};

/** Phones and tablets: a card per product with the same actions. */
export const ProductCards = ({ products, onEdit, onDelete }: ProductListProps) => (
  <ul className="grid gap-px border-y border-rule bg-rule md:grid-cols-2">
    {products.map((product) => (
      <li key={product._id} className="flex gap-4 bg-paper py-4 md:px-4 md:odd:pl-0 md:even:pr-0">
        <ProductThumb src={product.image[0]} className="w-20" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="caption flex flex-wrap items-center gap-x-2 text-muted">
            {formatCatalogueNo(product.no)}
            {product.bestseller && (
              <Badge tone="accent" className="text-ink">
                Bestseller
              </Badge>
            )}
          </p>
          <p className="line-clamp-2 text-sm font-medium">{product.name}</p>
          <p className="text-xs text-muted">
            {product.category} · {product.subCategory}
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="tabular font-mono text-sm">{formatPrice(product.price)}</span>
            <Sizes sizes={product.sizes} />
          </div>
          <Rating product={product} />
        </div>
        <div className="-mt-1.5 -mr-2">
          <Actions product={product} onEdit={onEdit} onDelete={onDelete} vertical />
        </div>
      </li>
    ))}
  </ul>
);
