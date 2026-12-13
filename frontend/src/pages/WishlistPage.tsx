import { FavouriteIcon } from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductGrid";
import { ButtonLink } from "@/components/ui/Button";
import { ErrorState, StatePanel } from "@/components/ui/StatePanel";
import { useProductMap } from "@/features/catalog/queries";
import type { Product } from "@/features/catalog/types";
import { useWishlistStore } from "@/features/wishlist/store";
import { getErrorMessage } from "@/lib/api";
import { plural } from "@/lib/format";
import { useDocumentTitle } from "@/lib/use-document-title";

const WishlistPage = () => {
  useDocumentTitle("Wishlist");
  const ids = useWishlistStore((state) => state.ids);
  const { map, isPending, isError, error, refetch, isRefetching } = useProductMap();
  const products = ids
    .map((id) => map.get(id))
    .filter((product): product is Product => Boolean(product));

  const content = () => {
    if (ids.length > 0 && isPending) return <ProductGridSkeleton count={Math.min(ids.length, 8)} />;
    if (isError) {
      return (
        <ErrorState
          message={getErrorMessage(error)}
          onRetry={() => void refetch()}
          retrying={isRefetching}
        />
      );
    }
    if (products.length === 0) {
      return (
        <StatePanel
          icon={FavouriteIcon}
          title="Nothing saved yet"
          className="border-t-0"
          action={<ButtonLink to="/collection">Find something</ButtonLink>}
        >
          Save pieces you like and come back to them when you're ready.
        </StatePanel>
      );
    }
    return <ProductGrid products={products} cols={4} />;
  };

  return (
    <>
      <PageHeader
        title="Wishlist"
        caption={ids.length ? plural(ids.length, "saved piece") : "Saved for later"}
        className="border-b border-ink"
      >
        <p className="max-w-lg text-muted">
          Saved on this device. Tap the heart on any piece to add or remove it.
        </p>
      </PageHeader>
      <div className="pt-8">{content()}</div>
    </>
  );
};

export default WishlistPage;
