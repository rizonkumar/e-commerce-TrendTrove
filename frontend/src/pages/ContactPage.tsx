import { ArrowUpRight01Icon, Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import { PageHeader } from "@/components/layout/PageHeader";
import { AccordionItem } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { InputField, TextareaField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Skeleton } from "@/components/ui/Skeleton";
import { useStoreConfig } from "@/features/checkout/queries";
import { formatPrice } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/shipping";
import { AUTHOR, EXCHANGE_DAYS, SOURCE_URL, SUPPORT_EMAIL, SUPPORT_HOURS } from "@/lib/site";
import { useDocumentTitle } from "@/lib/use-document-title";

const TOPICS = ["Order", "Sizing", "Exchange", "Something else"] as const;
type Topic = (typeof TOPICS)[number];

const schema = z.object({
  name: z.string().trim().min(2, "Tell us your name"),
  email: z.email("Enter a valid email address"),
  orderId: z.string().trim().optional(),
  message: z.string().trim().min(10, "Add a few more details (10+ characters)"),
});

type Values = z.infer<typeof schema>;

/** Opens the shopper's mail app with the message filled in; the demo has no mail server. */
const toMailto = (topic: Topic, { name, email, orderId, message }: Values) => {
  const subject = [`${topic}`, orderId && `order ${orderId}`].filter(Boolean).join(" · ");
  const body = `${message}\n\n${name}\n${email}`;
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`TrendTrove: ${subject}`)}&body=${encodeURIComponent(body)}`;
};

/** One numbered entry in the contact index, like a lookbook's table of contents. */
const IndexEntry = ({
  no,
  title,
  children,
}: {
  no: string;
  title: string;
  children: ReactNode;
}) => (
  <li className="flex flex-col gap-3 border-t border-rule pt-4 first:border-t-0 first:pt-0 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6 sm:first:border-l-0 sm:first:pl-0">
    <p className="caption text-muted">{no}</p>
    <h2 className="text-lg font-medium">{title}</h2>
    <div className="text-sm leading-relaxed text-muted">{children}</div>
  </li>
);

const CopyEmail = () => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy. Select the address instead");
    }
  };
  return (
    <button
      type="button"
      onClick={() => void copy()}
      className="inline-flex items-center gap-1.5 text-ink hover:text-muted"
      aria-live="polite"
    >
      <Icon icon={copied ? Tick02Icon : Copy01Icon} size={14} />
      <span className="caption">{copied ? "Copied" : "Copy address"}</span>
    </button>
  );
};

const CouponAnswer = () => {
  const config = useStoreConfig();
  if (config.isPending) return <Skeleton className="h-4 w-3/4" />;
  if (config.isError || config.data.coupons.length === 0)
    return <>Codes go in the summary at checkout. Only one code applies per order.</>;
  return (
    <>
      Enter a code in the summary at checkout; one code applies per order. Running now:
      <ul className="mt-3 space-y-1.5">
        {config.data.coupons.map((coupon) => (
          <li key={coupon.code} className="flex flex-wrap gap-x-3">
            <span className="font-mono text-ink">{coupon.code}</span>
            <span>{coupon.label}</span>
          </li>
        ))}
      </ul>
    </>
  );
};

const ContactPage = () => {
  useDocumentTitle("Contact");
  const [topic, setTopic] = useState<Topic>("Order");
  const [opened, setOpened] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  return (
    <>
      <PageHeader title="Get in touch" caption="Help · Contact" />

      <ol className="grid gap-6 border-t border-ink pt-8 sm:grid-cols-3 sm:gap-0">
        <IndexEntry no="01" title="Where's my order?">
          Every order has a live timeline in{" "}
          <Link to="/orders" className="link-underline text-ink">
            your orders
          </Link>
          , and you can cancel it there until it ships.
        </IndexEntry>
        <IndexEntry no="02" title="Write to us">
          <a href={`mailto:${SUPPORT_EMAIL}`} className="link-underline break-all text-ink">
            {SUPPORT_EMAIL}
          </a>
          <span className="mt-2 block">
            <CopyEmail />
          </span>
        </IndexEntry>
        <IndexEntry no="03" title="When we reply">
          Within a day, {SUPPORT_HOURS}. Order questions are answered first.
        </IndexEntry>
      </ol>

      <div className="mt-16 grid gap-14 lg:mt-24 lg:grid-cols-12 lg:gap-12">
        <section aria-labelledby="message-heading" className="lg:col-span-7">
          <SectionHeading title="Send a message" caption="Form" />
          <h2 id="message-heading" className="sr-only">
            Send a message
          </h2>
          <form
            noValidate
            onSubmit={handleSubmit((values) => {
              setOpened(true);
              window.location.assign(toMailto(topic, values));
            })}
            className="mt-8 grid gap-5 sm:grid-cols-2"
          >
            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-sm font-medium">What is it about?</legend>
              <div className="flex flex-wrap gap-2">
                {TOPICS.map((value) => (
                  <Chip key={value} selected={topic === value} onClick={() => setTopic(value)}>
                    {value}
                  </Chip>
                ))}
              </div>
            </fieldset>
            <InputField
              label="Name"
              autoComplete="name"
              error={errors.name?.message}
              {...register("name")}
            />
            <InputField
              label="Email"
              type="email"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email")}
            />
            {topic === "Order" && (
              <InputField
                label="Order number (optional)"
                placeholder="#A1B2C3"
                hint="On your order page, next to the date."
                className="sm:col-span-2"
                {...register("orderId")}
              />
            )}
            <TextareaField
              label="Message"
              className="sm:col-span-2"
              error={errors.message?.message}
              {...register("message")}
            />
            <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:gap-5">
              <Button type="submit" size="lg">
                Open in your email app
              </Button>
              <p className="text-xs text-muted" role="status">
                {opened
                  ? `Nothing opened? Write to ${SUPPORT_EMAIL} directly.`
                  : "This demo has no mail server, so your own email app sends it."}
              </p>
            </div>
          </form>
        </section>

        <section aria-labelledby="answers-heading" className="lg:col-span-5">
          <SectionHeading title="Answers first" caption="FAQ" />
          <h2 id="answers-heading" className="sr-only">
            Answers first
          </h2>
          <div className="mt-4">
            <AccordionItem title="How much is shipping?" defaultOpen>
              Free on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}, otherwise{" "}
              {formatPrice(SHIPPING_FEE)}. Orders leave the warehouse within 2 working days.
            </AccordionItem>
            <AccordionItem title="Can I exchange a size?">
              Yes, within {EXCHANGE_DAYS} days of delivery, as long as the piece is unworn with its
              tags on. Every product page has a size guide with measurements.
            </AccordionItem>
            <AccordionItem title="How do I cancel an order?">
              Open the order from{" "}
              <Link to="/orders" className="link-underline text-ink">
                your orders
              </Link>{" "}
              and choose Cancel order. It works until the parcel ships, and nothing is charged for
              cash on delivery.
            </AccordionItem>
            <AccordionItem title="Do you have discount codes?">
              <CouponAnswer />
            </AccordionItem>
            <AccordionItem title="How can I pay?">
              Cash on delivery everywhere. Card and UPI appear at checkout when online payments are
              switched on.
            </AccordionItem>
          </div>
        </section>
      </div>

      <section
        aria-labelledby="colophon-heading"
        className="mt-20 grid gap-10 border-t border-ink pt-8 lg:mt-28 lg:grid-cols-12"
      >
        <div className="space-y-4 lg:col-span-5">
          <p className="caption flex items-center gap-2 text-muted">
            <span className="mark" aria-hidden />
            Colophon
          </p>
          <h2 id="colophon-heading" className="display text-3xl sm:text-4xl">
            Behind the store
          </h2>
        </div>
        <div className="space-y-6 lg:col-span-7">
          <p className="max-w-prose text-lg leading-relaxed text-pretty">
            TrendTrove is a working demo store designed and built by{" "}
            <a
              href={AUTHOR.site}
              target="_blank"
              rel="noreferrer"
              className="link-underline font-medium"
            >
              {AUTHOR.name}
            </a>
            , a full stack engineer in {AUTHOR.city}. The orders, reviews and bag are real; nothing
            is shipped.
          </p>
          <ul className="border-t border-rule">
            {[...AUTHOR.links, { label: "Source code", href: SOURCE_URL }].map((link) => (
              <li key={link.label} className="border-b border-rule">
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group grid h-14 grid-cols-[7rem_1fr_auto] items-center gap-4 text-sm hover:text-muted sm:grid-cols-[10rem_1fr_auto]"
                >
                  <span className="font-medium">{link.label}</span>
                  <span className="caption truncate text-muted normal-case">
                    {link.href.replace(/^https:\/\/(www\.)?/, "")}
                  </span>
                  <Icon
                    icon={ArrowUpRight01Icon}
                    size={16}
                    className="text-muted transition-transform duration-150 ease-(--ease-out) group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
};

export default ContactPage;
