import {
  CheckmarkCircle02Icon,
  Copy01Icon,
  DeliveryTruck01Icon,
  PackageSearchIcon,
  ReturnRequestIcon,
} from "@hugeicons/core-free-icons";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";
import { useUiStore } from "@/app/ui-store";
import { ProductGrid } from "@/components/product/ProductGrid";
import { WishlistButton } from "@/components/product/WishlistButton";
import { AccordionItem } from "@/components/ui/Accordion";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { Price } from "@/components/ui/Price";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Rating } from "@/components/ui/Rating";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ErrorState, StatePanel } from "@/components/ui/StatePanel";
import { addToCart } from "@/features/cart/actions";
import { MAX_QUANTITY } from "@/features/cart/lines";
import { relatedTo } from "@/features/catalog/catalog";
import { useProduct } from "@/features/catalog/queries";
import { RecentlyViewed } from "@/features/recently-viewed/RecentlyViewed";
import { useRecentlyViewedStore } from "@/features/recently-viewed/store";
import { ReviewsSection } from "@/features/reviews/ReviewsSection";
import { getErrorMessage } from "@/lib/api";
import { formatCatalogueNo, formatPrice } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping";
import { useDocumentTitle } from "@/lib/use-document-title";
import { Gallery } from "./product/Gallery";
import { ProductSkeleton } from "./product/ProductSkeleton";
import { SizeGuide } from "./product/SizeGuide";

const ProductPage = () => {
  const { productId } = useParams();
  const {
    product,
    data: products,
    isPending,
    isError,
    error,
    refetch,
    isRefetching,
  } = useProduct(productId);
  const openOverlay = useUiStore((state) => state.open);
  const track = useRecentlyViewedStore((state) => state.track);
  const [selection, setSelection] = useState({
    productId,
    size: "",
    quantity: 1,
    sizeError: false,
  });
  const [adding, setAdding] = useState(false);
  useDocumentTitle(product?.name);

  // A new product starts with a fresh selection
  const current =
    selection.productId === productId
      ? selection
      : { productId, size: "", quantity: 1, sizeError: false };
  const update = (patch: Partial<typeof current>) => setSelection({ ...current, ...patch });

  useEffect(() => {
    if (product) track(product._id);
  }, [product, track]);

  if (isPending) return <ProductSkeleton />;
  if (isError) {
    return (
      <ErrorState
        className="mt-10"
        message={getErrorMessage(error)}
        onRetry={() => void refetch()}
        retrying={isRefetching}
      />
    );
  }
  if (!product) {
    return (
      <StatePanel
        icon={PackageSearchIcon}
        title="This piece isn't available"
        className="mt-10"
        action={<ButtonLink to="/collection">Browse the collection</ButtonLink>}
      >
        It may have sold out or been removed from the catalogue.
      </StatePanel>
    );
  }

  const related = relatedTo(product, products ?? [], 4);

  const onAdd = async () => {
    if (!current.size) {
      update({ sizeError: true });
      return;
    }
    setAdding(true);
    const added = await addToCart(product._id, current.size, current.quantity);
    setAdding(false);
    if (added) openOverlay("cart");
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  return (
    <>
      <nav aria-label="Breadcrumb" className="caption pt-6 text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link to="/collection" className="link-underline">
              Shop
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link to={`/collection?category=${product.category}`} className="link-underline">
              {product.category}
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link
              to={`/collection?category=${product.category}&type=${product.subCategory}`}
              className="link-underline"
            >
              {product.subCategory}
            </Link>
          </li>
        </ol>
      </nav>

      <div className="grid gap-10 pt-6 pb-20 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          <Gallery images={product.image} name={product.name} />
        </div>

        <div className="lg:col-span-5">
          <div className="space-y-6 lg:sticky lg:top-32">
            <div className="space-y-3">
              <p className="caption flex items-center gap-2 text-muted">
                {product.isNew && <span className="mark" aria-hidden />}
                {formatCatalogueNo(product.no)}
                {product.isNew && " · New"}
                {product.bestseller && " · Bestseller"}
              </p>
              <h1 className="text-2xl leading-tight font-medium text-balance sm:text-3xl">
                {product.name}
              </h1>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <Price amount={product.price} className="text-xl" />
                {Boolean(product.ratingCount) && (
                  <a href="#reviews" className="hover:underline">
                    <Rating value={product.ratingAverage ?? 0} count={product.ratingCount} />
                  </a>
                )}
              </div>
              <p className="text-xs text-muted">Inclusive of all taxes</p>
            </div>

            <p className="leading-relaxed text-muted">{product.description}</p>

            <fieldset className="space-y-3">
              <div className="flex items-center justify-between">
                <legend className="text-sm font-medium">
                  Size
                  {current.size && <span className="font-normal text-muted">: {current.size}</span>}
                </legend>
                <SizeGuide />
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <Chip
                    key={size}
                    selected={size === current.size}
                    onClick={() => update({ size, sizeError: false })}
                  >
                    {size}
                  </Chip>
                ))}
              </div>
              {current.sizeError && (
                <p className="text-xs text-danger" role="alert">
                  Pick a size to add this to your bag
                </p>
              )}
            </fieldset>

            <div className="flex items-stretch gap-2 sm:gap-3">
              <QuantityStepper
                label="Quantity"
                value={current.quantity}
                max={MAX_QUANTITY}
                onChange={(quantity) => update({ quantity })}
              />
              <Button
                size="md"
                className="min-w-0 flex-1"
                onClick={() => void onAdd()}
                loading={adding}
              >
                Add to bag
                {/* The price sits just above; on narrow phones the button keeps it short. */}
                <span className="hidden min-[420px]:inline">
                  · {formatPrice(product.price * current.quantity)}
                </span>
              </Button>
              <WishlistButton productId={product._id} productName={product.name} variant="inline" />
            </div>

            <ul className="space-y-2.5 border-y border-rule py-5 text-sm">
              <li className="flex items-center gap-3">
                <Icon icon={DeliveryTruck01Icon} size={18} />
                Free shipping over {formatPrice(FREE_SHIPPING_THRESHOLD)}, otherwise ₹99
              </li>
              <li className="flex items-center gap-3">
                <Icon icon={ReturnRequestIcon} size={18} /> Exchange within 30 days
              </li>
              <li className="flex items-center gap-3">
                <Icon icon={CheckmarkCircle02Icon} size={18} /> Cash on delivery available
              </li>
            </ul>

            <div>
              <AccordionItem title="Details" defaultOpen>
                <dl className="grid grid-cols-[7rem_1fr] gap-y-2">
                  <dt>Category</dt>
                  <dd className="text-ink">{product.category}</dd>
                  <dt>Type</dt>
                  <dd className="text-ink">{product.subCategory}</dd>
                  <dt>Sizes</dt>
                  <dd className="text-ink">{product.sizes.join(" · ")}</dd>
                  <dt>Catalogue</dt>
                  <dd className="font-mono text-ink">{formatCatalogueNo(product.no)}</dd>
                </dl>
              </AccordionItem>
              <AccordionItem title="Fabric & care">
                Machine wash cold with similar colours. Do not bleach. Tumble dry low or line dry in
                the shade. Warm iron if needed.
              </AccordionItem>
              <AccordionItem title="Shipping & exchanges">
                Orders ship within 2 working days. Exchange unworn pieces with tags within 30 days
                of delivery.
              </AccordionItem>
            </div>

            <button
              type="button"
              onClick={() => void copyLink()}
              className="link-underline inline-flex items-center gap-2 text-xs text-muted hover:text-ink"
            >
              <Icon icon={Copy01Icon} size={14} /> Copy link to this piece
            </button>
          </div>
        </div>
      </div>

      <ReviewsSection productId={product._id} sizes={product.sizes} />

      {related.length > 0 && (
        <section className="pt-20">
          <SectionHeading
            title="Wear it with"
            caption={`More ${product.category.toLowerCase()}`}
            className="mb-8"
          />
          <ProductGrid products={related} cols={4} />
        </section>
      )}

      <RecentlyViewed excludeId={product._id} className="pt-20" />
    </>
  );
};

export default ProductPage;
