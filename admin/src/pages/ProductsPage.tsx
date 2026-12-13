import { AddSquareIcon, PackageIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FilterChips } from "@/components/ui/FilterChips";
import { Icon } from "@/components/ui/Icon";
import { SearchField } from "@/components/ui/SearchField";
import { Select } from "@/components/ui/Select";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/StatePanel";
import { EditProductSheet } from "@/features/products/EditProductSheet";
import {
  countByCategory,
  DEFAULT_PRODUCT_SORT,
  filterProducts,
  type CategoryFilter,
  type ProductSortKey,
} from "@/features/products/filter";
import { ProductCards, ProductsTable } from "@/features/products/ProductsTable";
import { useProducts, useRemoveProduct } from "@/features/products/queries";
import { CATEGORIES, type Category, type Product } from "@/features/products/types";
import { getErrorMessage } from "@/lib/api";
import { plural } from "@/lib/format";
import type { Sort } from "@/lib/sort";
import { useDocumentTitle } from "@/lib/use-document-title";

const CATEGORY_OPTIONS: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "All" },
  ...CATEGORIES.map((category) => ({ value: category, label: category })),
];

const SORT_OPTIONS = [
  { value: "added:desc", label: "Newest first" },
  { value: "added:asc", label: "Oldest first" },
  { value: "name:asc", label: "Name A–Z" },
  { value: "price:desc", label: "Price, high to low" },
  { value: "price:asc", label: "Price, low to high" },
  { value: "rating:desc", label: "Top rated" },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];

const isCategory = (value: string | null): value is Category =>
  (CATEGORIES as readonly string[]).includes(value ?? "");

const ProductsSkeleton = () => (
  <LoadingRegion label="Loading products">
    <div className="divide-y divide-rule border-y border-rule">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="flex items-center gap-4 py-3 lg:px-4">
          <Skeleton className="aspect-[13/15] w-10 shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-4 w-3/5" />
          </div>
          <Skeleton className="hidden h-4 w-20 lg:block" />
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  </LoadingRegion>
);

const ProductsPage = () => {
  useDocumentTitle("Products");
  const products = useProducts();
  const remove = useRemoveProduct();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<Sort<ProductSortKey>>(DEFAULT_PRODUCT_SORT);
  const [editing, setEditing] = useState<Product>();
  const [deleting, setDeleting] = useState<Product>();

  const categoryParam = params.get("category");
  const category: CategoryFilter = isCategory(categoryParam) ? categoryParam : "all";
  const setCategory = (value: CategoryFilter) =>
    setParams(value === "all" ? {} : { category: value }, {
      replace: true,
      preventScrollReset: true,
    });

  const all = useMemo(() => products.data ?? [], [products.data]);
  const visible = useMemo(
    () => filterProducts(all, { search, category, sort }),
    [all, search, category, sort],
  );
  const counts = useMemo(() => countByCategory(all, search), [all, search]);
  // Show the latest copy after a save
  const editingNow = editing && all.find((product) => product._id === editing._id);

  const confirmDelete = () => {
    if (!deleting) return;
    const { name } = deleting;
    remove.mutate(deleting._id, {
      onSuccess: () => {
        toast.success(`Deleted ${name}`);
        setDeleting(undefined);
      },
      onError: (error) => toast.error(getErrorMessage(error, `${name} couldn't be deleted`)),
    });
  };

  const list = () => {
    if (products.isPending) return <ProductsSkeleton />;
    if (products.isError)
      return (
        <ErrorState
          message={getErrorMessage(products.error)}
          onRetry={() => void products.refetch()}
          retrying={products.isFetching}
        />
      );
    if (all.length === 0)
      return (
        <EmptyState
          icon={PackageIcon}
          title="The catalogue is empty"
          action={<ButtonLink to="/products/new">Add the first product</ButtonLink>}
        >
          Products you add here go live on the storefront straight away.
        </EmptyState>
      );
    if (visible.length === 0)
      return (
        <EmptyState
          icon={Search01Icon}
          title="No matching products"
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch("");
                setCategory("all");
              }}
            >
              Clear filters
            </Button>
          }
        >
          Nothing matches {search ? `“${search}”` : "this filter"}
          {category !== "all" ? ` in ${category}` : ""}.
        </EmptyState>
      );
    return (
      <>
        <p className="sr-only" role="status">
          {plural(visible.length, "product")} shown
        </p>
        <div className="hidden lg:block">
          <ProductsTable
            products={visible}
            onEdit={setEditing}
            onDelete={setDeleting}
            sort={sort}
            onSort={setSort}
          />
        </div>
        <div className="lg:hidden">
          <ProductCards products={visible} onEdit={setEditing} onDelete={setDeleting} />
        </div>
      </>
    );
  };

  return (
    <div className="space-y-8">
      <PageHeader
        caption={products.data ? plural(all.length, "product") : "Catalogue"}
        title="Products"
        description="Everything live on the storefront. Edit details or remove a product."
        actions={
          <ButtonLink to="/products/new">
            <Icon icon={AddSquareIcon} size={18} />
            Add product
          </ButtonLink>
        }
      />

      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <SearchField
            label="Search products"
            placeholder="Name, type or catalogue number"
            value={search}
            onChange={setSearch}
            className="flex-1 sm:max-w-md"
          />
          <Select
            label="Sort products"
            hideLabel
            prefix="Sort"
            options={SORT_OPTIONS}
            value={`${sort.key}:${sort.direction}` as SortValue}
            onChange={(value) => {
              const [key, direction] = value.split(":") as [ProductSortKey, "asc" | "desc"];
              setSort({ key, direction });
            }}
            className="sm:ml-auto sm:w-64 lg:hidden"
          />
        </div>
        <FilterChips
          label="Filter by category"
          options={CATEGORY_OPTIONS}
          value={category}
          counts={counts}
          onChange={setCategory}
        />
      </div>

      {list()}

      <EditProductSheet product={editingNow} onClose={() => setEditing(undefined)} />
      <ConfirmDialog
        open={Boolean(deleting)}
        title={deleting ? `Delete ${deleting.name}?` : "Delete product?"}
        confirmLabel="Delete product"
        tone="danger"
        loading={remove.isPending}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(undefined)}
      >
        <p>
          It comes off the storefront, out of every saved bag, and its reviews are removed. Past
          orders keep their copy of it. This can't be undone.
        </p>
      </ConfirmDialog>
    </div>
  );
};

export default ProductsPage;
