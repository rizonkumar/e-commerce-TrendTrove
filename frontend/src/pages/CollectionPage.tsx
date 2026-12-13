import { Cancel01Icon, FilterHorizontalIcon, SearchRemoveIcon } from "@hugeicons/core-free-icons";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductGrid";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { ErrorState, StatePanel } from "@/components/ui/StatePanel";
import { FilterPanel } from "@/features/catalog/FilterPanel";
import {
  applyFilters,
  facetCounts,
  countActiveFilters,
  PRICE_BANDS,
  SORTS,
  type Filters,
  type Sort,
} from "@/features/catalog/filters";
import { useCatalogue } from "@/features/catalog/queries";
import { useFilters } from "@/features/catalog/use-filters";
import { getErrorMessage } from "@/lib/api";
import { plural } from "@/lib/format";
import { useDocumentTitle } from "@/lib/use-document-title";

const PAGE_SIZE = 12;

const titleFor = (filters: Filters) => {
  if (filters.q) return `“${filters.q}”`;
  if (filters.categories.length === 1) return filters.categories[0] ?? "Shop";
  if (filters.types.length === 1) return filters.types[0] ?? "Shop";
  if (filters.sort === "newest" && countActiveFilters(filters) === 0) return "New in";
  return "All clothing";
};

/** Removable chips for everything currently filtering the grid. */
const ActiveFilters = ({ filters, update, reset }: ReturnType<typeof useFilters>) => {
  const chips = [
    ...filters.categories.map((value) => ({
      label: value,
      remove: () => update({ categories: filters.categories.filter((v) => v !== value) }),
    })),
    ...filters.types.map((value) => ({
      label: value,
      remove: () => update({ types: filters.types.filter((v) => v !== value) }),
    })),
    ...filters.sizes.map((value) => ({
      label: `Size ${value}`,
      remove: () => update({ sizes: filters.sizes.filter((v) => v !== value) }),
    })),
    ...(filters.price
      ? [{ label: PRICE_BANDS[filters.price].label, remove: () => update({ price: null }) }]
      : []),
    ...(filters.q ? [{ label: `Search: ${filters.q}`, remove: () => update({ q: "" }) }] : []),
  ];
  if (chips.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.label}
          type="button"
          onClick={chip.remove}
          aria-label={`Remove filter ${chip.label}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-xs bg-surface-2 pr-2 pl-3 text-xs transition-colors hover:bg-rule"
        >
          {chip.label}
          <Icon icon={Cancel01Icon} size={12} />
        </button>
      ))}
      {chips.length > 1 && (
        <button
          type="button"
          onClick={reset}
          className="link-underline ml-1 text-xs text-muted hover:text-ink"
        >
          Clear all
        </button>
      )}
    </div>
  );
};

const CollectionPage = () => {
  const filterState = useFilters();
  const { filters, update, reset } = filterState;
  const { data: products, isPending, isError, error, refetch, isRefetching } = useCatalogue();
  const [sheetOpen, setSheetOpen] = useState(false);
  // Paging resets whenever the filters change
  const signature = JSON.stringify(filters);
  const [paging, setPaging] = useState({ signature, count: PAGE_SIZE });
  const visible = paging.signature === signature ? paging.count : PAGE_SIZE;
  const title = titleFor(filters);
  useDocumentTitle(filters.q ? `Search: ${filters.q}` : title);

  const results = useMemo(() => applyFilters(products ?? [], filters), [products, filters]);
  const counts = useMemo(() => facetCounts(products ?? [], filters), [products, filters]);

  const active = countActiveFilters(filters);
  const shown = results.slice(0, visible);

  return (
    <>
      <PageHeader
        title={title}
        caption={filters.q ? "Search results" : "Shop"}
        className="border-b border-ink"
      />

      <div className="grid gap-10 pt-6 lg:grid-cols-[15rem_1fr] xl:grid-cols-[17rem_1fr]">
        <aside aria-label="Filters" className="hidden lg:block">
          <div className="sticky top-32">
            <FilterPanel filters={filters} update={update} counts={counts} />
          </div>
        </aside>

        <div className="min-w-0 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="caption text-muted" role="status" aria-live="polite">
              {isPending ? "Loading…" : plural(results.length, "piece")}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="lg:hidden"
                onClick={() => setSheetOpen(true)}
              >
                <Icon icon={FilterHorizontalIcon} size={16} />
                Filters{active ? ` (${active})` : ""}
              </Button>
              <label className="relative inline-flex items-center">
                <span className="sr-only">Sort by</span>
                <select
                  value={filters.sort}
                  onChange={(event) => update({ sort: event.target.value as Sort })}
                  className="h-9 appearance-none rounded-xs border border-rule bg-paper pr-8 pl-3 text-sm transition-colors hover:border-ink focus-visible:border-ink"
                >
                  {(Object.keys(SORTS) as Sort[]).map((sort) => (
                    <option key={sort} value={sort}>
                      {SORTS[sort]}
                    </option>
                  ))}
                </select>
                <span aria-hidden className="pointer-events-none absolute right-3 text-xs">
                  ↓
                </span>
              </label>
            </div>
          </div>

          <ActiveFilters {...filterState} />

          {isPending && <ProductGridSkeleton count={9} cols={3} />}

          {isError && (
            <ErrorState
              message={getErrorMessage(error)}
              onRetry={() => void refetch()}
              retrying={isRefetching}
            />
          )}

          {products && results.length === 0 && (
            <StatePanel
              icon={SearchRemoveIcon}
              title="Nothing matches"
              action={
                <Button
                  variant="secondary"
                  onClick={() =>
                    update({ categories: [], types: [], sizes: [], price: null, q: "" })
                  }
                >
                  Clear filters
                </Button>
              }
            >
              {filters.q
                ? `No pieces match “${filters.q}” with these filters. Try fewer filters or a broader word.`
                : "No pieces match all of these filters. Remove one to see more."}
            </StatePanel>
          )}

          {shown.length > 0 && (
            <>
              <ProductGrid products={shown} cols={3} priorityCount={3} />
              <div className="flex flex-col items-center gap-4 border-t border-rule pt-8">
                <p className="caption text-muted">
                  Showing {shown.length} of {results.length}
                </p>
                {shown.length < results.length && (
                  <Button
                    variant="secondary"
                    onClick={() => setPaging({ signature, count: visible + PAGE_SIZE })}
                  >
                    Show more
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <Dialog
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Filters"
        variant="sheet"
        side="bottom"
        footer={
          <div className="grid grid-cols-2 gap-3 p-4">
            <Button variant="secondary" onClick={reset} disabled={active === 0}>
              Clear
            </Button>
            <Button onClick={() => setSheetOpen(false)}>
              Show {plural(results.length, "piece")}
            </Button>
          </div>
        }
      >
        <div className="p-5">
          <FilterPanel filters={filters} update={update} counts={counts} />
        </div>
      </Dialog>
    </>
  );
};

export default CollectionPage;
