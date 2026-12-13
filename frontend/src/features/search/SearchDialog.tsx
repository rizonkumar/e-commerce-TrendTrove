import { ArrowRight01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { useDeferredValue, useEffect, useId, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useUiStore } from "@/app/ui-store";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { Price } from "@/components/ui/Price";
import { ProductImage } from "@/components/product/ProductImage";
import { cn } from "@/lib/cn";
import { formatCatalogueNo, plural } from "@/lib/format";
import { matchesQuery } from "../catalog/filters";
import { useCatalogue } from "../catalog/queries";

const MAX_RESULTS = 6;
const SUGGESTIONS = ["Jacket", "Cotton top", "Trousers", "Kids", "Winterwear"];

export const SearchDialog = () => {
  const { overlay, open, close } = useUiStore();
  const isOpen = overlay === "search";
  const navigate = useNavigate();
  const listId = useId();
  const { data: products = [], isPending } = useCatalogue();
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query.trim());
  const [active, setActive] = useState(0);

  const matches = useMemo(
    () => (deferred ? products.filter((product) => matchesQuery(product, deferred)) : []),
    [products, deferred],
  );
  const results = matches.slice(0, MAX_RESULTS);

  // ⌘K / Ctrl+K anywhere, "/" when not typing
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing =
        event.target instanceof Element &&
        event.target.closest("input, textarea, select, [contenteditable]") !== null;
      if (
        (event.key === "k" && (event.metaKey || event.ctrlKey)) ||
        (event.key === "/" && !typing)
      ) {
        event.preventDefault();
        open("search");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const finish = (to: string) => {
    close();
    setQuery("");
    void navigate(to);
  };

  const seeAll = () => finish(`/collection?q=${encodeURIComponent(deferred)}`);

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      setActive((index) =>
        results.length ? (index + delta + results.length) % results.length : 0,
      );
    }
    if (event.key === "Enter" && deferred) {
      event.preventDefault();
      const chosen = results[active];
      if (chosen) finish(`/product/${chosen._id}`);
      else seeAll();
    }
  };

  return (
    <Dialog
      open={isOpen}
      onClose={close}
      title="Search"
      className="mt-[10vh] mb-auto max-h-[75dvh]"
    >
      <div className="sticky top-0 z-10 border-b border-rule bg-paper px-5">
        <label className="flex h-16 items-center gap-3">
          <Icon icon={Search01Icon} className="text-muted" />
          <span className="sr-only">Search products</span>
          <input
            autoFocus
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Search tops, trousers, jackets…"
            className="h-full flex-1 bg-transparent text-lg outline-none placeholder:text-muted/70"
          />
          <kbd className="caption hidden rounded-xs border border-rule px-1.5 py-0.5 text-[10px] text-muted sm:block">
            Esc
          </kbd>
        </label>
      </div>

      <div className="px-5 py-5">
        {!deferred && (
          <div className="space-y-3">
            <p className="caption text-muted">Try</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setQuery(suggestion)}
                  className="h-9 rounded-xs border border-rule px-3 text-sm transition-colors hover:border-ink"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {deferred && isPending && <p className="text-sm text-muted">Loading the catalogue…</p>}

        {deferred && !isPending && results.length === 0 && (
          <p className="py-6 text-sm text-muted" role="status">
            Nothing matches “{deferred}”. Try a broader word like “top” or “jacket”.
          </p>
        )}

        {results.length > 0 && (
          <>
            <p className="caption mb-3 text-muted" role="status">
              {plural(matches.length, "result")}
            </p>
            <ul id={listId} role="listbox" aria-label="Products" className="divide-y divide-rule">
              {results.map((product, index) => (
                <li
                  key={product._id}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={index === active}
                >
                  <Link
                    to={`/product/${product._id}`}
                    onClick={() => finish(`/product/${product._id}`)}
                    onMouseEnter={() => setActive(index)}
                    className={cn(
                      "flex items-center gap-4 py-3 pr-2 transition-colors",
                      index === active && "bg-surface",
                    )}
                  >
                    <ProductImage src={product.image[0]} alt="" frameClassName="w-12 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="caption text-muted">
                        {formatCatalogueNo(product.no)} / {product.category}
                      </p>
                      <p className="truncate text-sm">{product.name}</p>
                    </div>
                    <Price amount={product.price} className="text-sm" />
                  </Link>
                </li>
              ))}
            </ul>
            {matches.length > MAX_RESULTS && (
              <button
                type="button"
                onClick={seeAll}
                className="link-underline mt-4 inline-flex items-center gap-2 text-sm font-medium"
              >
                See all {matches.length} results <Icon icon={ArrowRight01Icon} size={16} />
              </button>
            )}
          </>
        )}
      </div>
    </Dialog>
  );
};
