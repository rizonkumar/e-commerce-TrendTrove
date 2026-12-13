import {
  ArrowRight01Icon,
  DeliveryTruck01Icon,
  Money03Icon,
  ReturnRequestIcon,
} from "@hugeicons/core-free-icons";
import { Link } from "react-router";
import heroImage from "@/assets/hero.jpg";
import { ProductCard } from "@/components/product/ProductCard";
import {
  ProductCardSkeleton,
  ProductGrid,
  ProductGridSkeleton,
} from "@/components/product/ProductGrid";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/StatePanel";
import { bestsellers, newest } from "@/features/catalog/catalog";
import { useCatalogue } from "@/features/catalog/queries";
import { CATEGORIES, type Product } from "@/features/catalog/types";
import { useCategoryCounts } from "@/features/catalog/use-category-counts";
import { RecentlyViewed } from "@/features/recently-viewed/RecentlyViewed";
import { getErrorMessage } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { useDocumentTitle } from "@/lib/use-document-title";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping";
import { NewsletterForm } from "./home/NewsletterForm";

const Hero = ({ products }: { products: Product[] | undefined }) => {
  const counts = useCategoryCounts(products);
  return (
    <section className="grid gap-8 pt-6 pb-16 sm:pt-10 lg:grid-cols-12 lg:gap-10 lg:pb-24">
      <div className="flex flex-col justify-between gap-10 lg:col-span-7">
        <div className="space-y-6">
          <p className="caption flex items-center gap-2 text-muted">
            <span className="mark" aria-hidden /> The everyday edit · {products?.length ?? "—"}{" "}
            pieces
          </p>
          <h1 className="display text-[clamp(3.25rem,10.5vw,9.5rem)] leading-[0.86]">
            Worn
            <br />
            daily.
          </h1>
          <p className="max-w-md text-lg text-pretty text-muted">
            Cotton tops, tapered trousers and jackets that keep their shape, for women, men and
            kids.
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/collection?sort=newest" size="lg">
              Shop new in
            </ButtonLink>
            <ButtonLink to="/collection" size="lg" variant="secondary">
              Browse everything
            </ButtonLink>
          </div>
        </div>

        <nav aria-label="Shop by category" className="border-t border-ink">
          <ul>
            {CATEGORIES.map((category) => (
              <li key={category} className="border-b border-rule">
                <Link
                  to={`/collection?category=${category}`}
                  className="group flex items-center justify-between py-4 transition-colors"
                >
                  <span className="display text-2xl transition-transform duration-300 ease-(--ease-out) group-hover:translate-x-2 sm:text-3xl">
                    {category}
                  </span>
                  <span className="caption flex items-center gap-3 text-muted group-hover:text-ink">
                    {products ? `${counts[category]} pieces` : <Skeleton className="h-3 w-16" />}
                    <Icon icon={ArrowRight01Icon} size={18} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <figure className="lg:col-span-5">
        <div className="relative aspect-[4/5] overflow-hidden bg-surface lg:aspect-auto lg:h-full lg:min-h-[36rem]">
          <img
            src={heroImage}
            alt="Model in a sheer black wrap scarf against a pink backdrop"
            fetchPriority="high"
            className="absolute inset-0 size-full object-cover object-[60%_center]"
          />
        </div>
        <figcaption className="caption mt-3 flex justify-between text-muted">
          <span>Look 01 · Layering</span>
          <span>Winterwear</span>
        </figcaption>
      </figure>
    </section>
  );
};

const NewArrivals = ({ products }: { products: Product[] }) => (
  <section className="pb-20">
    <SectionHeading
      title="New in"
      caption={`${products.length} latest pieces`}
      action={
        <Link to="/collection?sort=newest" className="link-underline text-sm">
          View all
        </Link>
      }
      className="mb-8"
    />
    <ProductGrid products={products} cols={4} />
  </section>
);

/** One large feature tile and four smaller ones: a magazine spread, not a uniform grid. */
const Bestsellers = ({ products }: { products: Product[] }) => {
  const [feature, ...rest] = products;
  if (!feature) return null;
  return (
    <section className="pb-20">
      <SectionHeading title="Most worn" caption="Bestsellers" className="mb-8" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
        <ProductCard product={feature} size="feature" className="col-span-2 row-span-2" />
        {rest.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
};

const SERVICES = [
  {
    icon: DeliveryTruck01Icon,
    title: "Free shipping",
    body: `On orders over ${formatPrice(FREE_SHIPPING_THRESHOLD)}. Everything else ships for ₹99.`,
  },
  {
    icon: ReturnRequestIcon,
    title: "30-day exchanges",
    body: "Wrong size? Swap it within 30 days of delivery, unworn with tags on.",
  },
  {
    icon: Money03Icon,
    title: "Cash on delivery",
    body: "Pay when it arrives, or pay online where card payments are enabled.",
  },
];

const Services = () => (
  <section aria-label="Shopping with us" className="grid border-y border-ink sm:grid-cols-3">
    {SERVICES.map((service, index) => (
      <div
        key={service.title}
        className={`space-y-2 py-8 sm:px-8 ${index > 0 ? "border-t border-rule sm:border-t-0 sm:border-l" : "sm:pl-0"}`}
      >
        <h3 className="flex items-center gap-2.5 font-medium">
          <Icon icon={service.icon} size={18} />
          {service.title}
        </h3>
        <p className="text-sm text-muted">{service.body}</p>
      </div>
    ))}
  </section>
);

const HomeSkeleton = () => (
  <>
    <div className="pb-20">
      <Skeleton className="mb-8 h-12 w-48" />
      <ProductGridSkeleton count={4} cols={4} />
    </div>
    <div className="grid grid-cols-2 gap-6 pb-20 lg:grid-cols-4">
      <div className="col-span-2 row-span-2">
        <ProductCardSkeleton />
      </div>
      {[0, 1, 2, 3].map((key) => (
        <ProductCardSkeleton key={key} />
      ))}
    </div>
  </>
);

const HomePage = () => {
  useDocumentTitle();
  const { data: products, isPending, isError, error, refetch, isRefetching } = useCatalogue();

  return (
    <>
      <Hero products={products} />
      {isPending && <HomeSkeleton />}
      {isError && (
        <ErrorState
          title="The catalogue didn't load"
          message={getErrorMessage(error)}
          onRetry={() => void refetch()}
          retrying={isRefetching}
          className="mb-20"
        />
      )}
      {products && (
        <>
          <NewArrivals products={newest(products, 4)} />
          <Bestsellers products={bestsellers(products, 5)} />
        </>
      )}
      <Services />
      <RecentlyViewed className="pt-20" />
      <NewsletterForm />
    </>
  );
};

export default HomePage;
