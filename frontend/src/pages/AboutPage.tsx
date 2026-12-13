import atelier from "@/assets/atelier.jpg";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/shipping";
import { useDocumentTitle } from "@/lib/use-document-title";

const PRINCIPLES = [
  {
    title: "Fewer, better pieces",
    body: "A small catalogue of everyday clothes we'd wear ourselves, restocked rather than replaced each season.",
  },
  {
    title: "Honest fabric",
    body: "Cotton, denim and wool blends, chosen to wash well and keep their shape.",
  },
  {
    title: "Sizes that make sense",
    body: "One size chart across the store, from S to XXL, with measurements on every product.",
  },
];

const AboutPage = () => {
  useDocumentTitle("About");
  return (
    <>
      <PageHeader title="Made to be worn" caption="About TrendTrove" />
      <div className="grid gap-12 border-t border-ink pt-10 lg:grid-cols-12">
        <figure className="lg:col-span-6">
          <img
            src={atelier}
            alt="Folded jeans, a knit cardigan and suede boots laid flat"
            className="aspect-square w-full object-cover"
          />
          <figcaption className="caption mt-3 text-muted">
            Denim, knitwear and suede, the everyday kit
          </figcaption>
        </figure>
        <div className="space-y-6 text-lg leading-relaxed lg:col-span-5 lg:col-start-8">
          <p>
            TrendTrove started with a simple idea: the clothes you reach for most should be the
            easiest to buy again. So we keep the range tight, describe it plainly and number every
            piece like a printed lookbook.
          </p>
          <p className="text-muted">
            Every product carries a catalogue number. It never changes, so “No. 014” is always the
            same jacket, whether you found it last week or last year.
          </p>
          <ButtonLink to="/collection" size="lg">
            Browse the catalogue
          </ButtonLink>
        </div>
      </div>

      <section className="mt-24 grid border-y border-ink md:grid-cols-3">
        {PRINCIPLES.map((principle, index) => (
          <div
            key={principle.title}
            className={`space-y-2 py-8 md:px-8 ${index ? "border-t border-rule md:border-t-0 md:border-l" : "md:pl-0"}`}
          >
            <h2 className="font-medium">{principle.title}</h2>
            <p className="text-sm text-muted">{principle.body}</p>
          </div>
        ))}
      </section>

      <section id="care" className="mt-24 grid scroll-mt-32 gap-8 lg:grid-cols-12">
        <h2 className="display text-2xl lg:col-span-4">Shipping & exchanges</h2>
        <dl className="grid gap-6 text-sm sm:grid-cols-2 lg:col-span-8">
          <div className="space-y-1">
            <dt className="font-medium">Shipping</dt>
            <dd className="text-muted">
              Free over {formatPrice(FREE_SHIPPING_THRESHOLD)}, otherwise{" "}
              {formatPrice(SHIPPING_FEE)}. Orders leave our warehouse within 2 working days.
            </dd>
          </div>
          <div className="space-y-1">
            <dt className="font-medium">Exchanges</dt>
            <dd className="text-muted">
              Swap the size within 30 days of delivery. Pieces must be unworn, with tags on.
            </dd>
          </div>
          <div className="space-y-1">
            <dt className="font-medium">Cancellations</dt>
            <dd className="text-muted">
              Cancel from your orders page any time before the parcel ships.
            </dd>
          </div>
          <div className="space-y-1">
            <dt className="font-medium">Payment</dt>
            <dd className="text-muted">
              Cash on delivery everywhere, plus card and UPI where online payments are enabled.
            </dd>
          </div>
        </dl>
      </section>
    </>
  );
};

export default AboutPage;
