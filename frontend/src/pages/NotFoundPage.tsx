import { Search01Icon } from "@hugeicons/core-free-icons";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { newest } from "@/features/catalog/catalog";
import { useCatalogue } from "@/features/catalog/queries";
import { useDocumentTitle } from "@/lib/use-document-title";

/** The 404 is styled as a catalogue entry that doesn't exist: No. 404, not in stock. */
const MissingFrame = ({ path }: { path: string }) => (
  <figure className="w-full max-w-sm">
    <div className="relative flex aspect-[13/15] items-center justify-center border border-dashed border-muted/50 bg-surface">
      <span className="display text-[clamp(4rem,16vw,7rem)] leading-none text-ink/10" aria-hidden>
        404
      </span>
      <span className="caption absolute top-3 left-3 flex items-center gap-2 text-muted">
        <span className="mark" aria-hidden /> Not in stock
      </span>
    </div>
    <figcaption className="mt-3 space-y-1.5">
      <p className="caption text-muted">No. 404 / Missing</p>
      <p className="truncate font-mono text-xs text-muted">{path}</p>
    </figcaption>
  </figure>
);

const NotFoundPage = () => {
  useDocumentTitle("Page not found");
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const { data: products } = useCatalogue();

  return (
    <>
      <section className="grid gap-12 pt-12 pb-20 sm:pt-16 lg:grid-cols-12 lg:items-end">
        <div className="space-y-8 lg:col-span-7">
          <div className="space-y-5">
            <p className="caption text-muted">Error 404</p>
            <h1 className="display text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.9]">
              This page
              <br />
              is out of stock.
            </h1>
            <p className="max-w-md text-lg text-muted">
              The link may be old, or the piece may have left the catalogue. Search for it, or start
              from something new.
            </p>
          </div>
          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              if (query.trim()) void navigate(`/collection?q=${encodeURIComponent(query.trim())}`);
            }}
            className="flex max-w-md items-center gap-3 border-b border-ink pb-2"
          >
            <Icon icon={Search01Icon} className="text-muted" />
            <label className="flex-1">
              <span className="sr-only">Search the store</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search the store"
                className="h-10 w-full bg-transparent text-lg outline-none placeholder:text-muted/70"
              />
            </label>
            <button type="submit" className="link-underline text-sm font-medium">
              Search
            </button>
          </form>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/collection">Shop the collection</ButtonLink>
            <ButtonLink to="/" variant="secondary">
              Back to home
            </ButtonLink>
          </div>
        </div>
        <div className="flex lg:col-span-4 lg:col-start-9 lg:justify-end">
          <MissingFrame path={location.pathname} />
        </div>
      </section>

      {products && (
        <section>
          <SectionHeading title="In stock instead" caption="Newest pieces" className="mb-8" />
          <ProductGrid products={newest(products, 4)} cols={4} />
        </section>
      )}
    </>
  );
};

export default NotFoundPage;
