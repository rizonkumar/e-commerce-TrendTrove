import { LockIcon, ShoppingBag01Icon } from "@hugeicons/core-free-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { useLastUsedAddress } from "@/features/checkout/last-address";
import { useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button, ButtonLink } from "@/components/ui/Button";
import { InputField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { ErrorState, StatePanel } from "@/components/ui/StatePanel";
import { useAuthStore } from "@/features/auth/store";
import { refreshCart } from "@/features/cart/actions";
import { OrderSummary } from "@/features/checkout/OrderSummary";
import { PaymentOptions } from "@/features/checkout/PaymentOptions";
import { useQuote, useStoreConfig } from "@/features/checkout/queries";
import { payWithRazorpay } from "@/features/checkout/razorpay";
import { addressSchema, type AddressValues } from "@/features/checkout/schema";
import { placeOrder, verifyRazorpay } from "@/features/orders/api";
import { orderKeys } from "@/features/orders/queries";
import type { PaymentMethod } from "@/features/orders/types";
import { getErrorMessage, getFieldErrors } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { useDocumentTitle } from "@/lib/use-document-title";

const ADDRESS_FIELDS: {
  name: keyof AddressValues;
  label: string;
  autoComplete: string;
  type?: string;
  span?: boolean;
  inputMode?: "numeric" | "tel";
}[] = [
  { name: "firstName", label: "First name", autoComplete: "given-name" },
  { name: "lastName", label: "Last name", autoComplete: "family-name" },
  { name: "email", label: "Email", autoComplete: "email", type: "email", span: true },
  {
    name: "phone",
    label: "Mobile number",
    autoComplete: "tel",
    type: "tel",
    inputMode: "tel",
    span: true,
  },
  { name: "street", label: "Street address", autoComplete: "street-address", span: true },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "state", label: "State", autoComplete: "address-level1" },
  { name: "zipcode", label: "PIN code", autoComplete: "postal-code", inputMode: "numeric" },
  { name: "country", label: "Country", autoComplete: "country-name" },
];

const Step = ({
  index,
  title,
  note,
  children,
}: {
  index: number;
  title: string;
  note?: ReactNode;
  children: ReactNode;
}) => (
  <section className="space-y-6 border-t border-ink pt-4">
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <h2 className="flex items-baseline gap-3">
        <span className="caption text-muted">Step {index}</span>
        <span className="display text-lg">{title}</span>
      </h2>
      {note && <p className="caption text-muted">{note}</p>}
    </div>
    {children}
  </section>
);

const CheckoutPage = () => {
  useDocumentTitle("Checkout");
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const client = useQueryClient();
  const [params] = useSearchParams();
  const [coupon, setCoupon] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("COD");
  const config = useStoreConfig();
  const quote = useQuote(coupon);
  const [firstName = "", ...rest] = (user?.name ?? "").split(" ");

  const form = useForm<AddressValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      firstName,
      lastName: rest.join(" "),
      email: user?.email ?? "",
      country: "India",
    },
  });
  const { errors } = form.formState;

  // Returning shoppers start from the address they used last time.
  const lastAddress = useLastUsedAddress(Boolean(user));
  const prefilled = Boolean(lastAddress.data);
  useEffect(() => {
    if (lastAddress.data && !form.formState.isDirty) form.reset(lastAddress.data);
  }, [lastAddress.data, form]);

  const finish = async (orderId: string) => {
    await refreshCart();
    await client.invalidateQueries({ queryKey: orderKeys.all });
    void navigate(`/orders/${orderId}?placed=1`, { replace: true });
  };

  const order = useMutation({
    mutationFn: async (address: AddressValues) => {
      const result = await placeOrder({
        address,
        paymentMethod: method,
        couponCode: coupon || undefined,
      });
      if (result.redirectUrl) {
        window.location.assign(result.redirectUrl);
        return null;
      }
      if (result.razorpay) {
        const payment = await payWithRazorpay(result.razorpay, {
          name: `${address.firstName} ${address.lastName}`,
          email: address.email,
          contact: address.phone,
        });
        await verifyRazorpay(result.order._id, payment);
      }
      return result.order._id;
    },
    onSuccess: async (orderId) => {
      // The order page shows its own "placed" banner, so no toast here.
      if (orderId) await finish(orderId);
    },
    onError: (error) => {
      for (const [field, message] of Object.entries(getFieldErrors(error))) {
        form.setError(field.replace("address.", "") as keyof AddressValues, { message });
      }
      toast.error(getErrorMessage(error, "We couldn't place your order"));
    },
  });

  if (quote.isError) {
    return (
      <ErrorState
        className="mt-10"
        message={getErrorMessage(quote.error)}
        onRetry={() => void quote.refetch()}
        retrying={quote.isRefetching}
      />
    );
  }

  if (quote.data && quote.data.items.length === 0) {
    return (
      <StatePanel
        icon={ShoppingBag01Icon}
        title="Your bag is empty"
        className="mt-10"
        action={<ButtonLink to="/collection">Start shopping</ButtonLink>}
      >
        Add something to your bag to check out.
      </StatePanel>
    );
  }

  return (
    <>
      <PageHeader
        title="Checkout"
        caption={
          <span className="inline-flex items-center gap-2">
            <Icon icon={LockIcon} size={13} /> Secure checkout
          </span>
        }
      />
      {params.get("cancelled") && (
        <p role="status" className="mb-8 border border-rule bg-surface px-4 py-3 text-sm">
          Payment was cancelled. Your bag is still here, so you can try again or pay on delivery.
        </p>
      )}
      <form
        noValidate
        onSubmit={form.handleSubmit((values) => order.mutate(values))}
        className="grid gap-12 lg:grid-cols-12"
      >
        <div className="space-y-12 lg:col-span-7">
          <Step
            index={1}
            title="Delivery address"
            note={prefilled ? "From your last order" : undefined}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {ADDRESS_FIELDS.map((field) => (
                <InputField
                  key={field.name}
                  label={field.label}
                  type={field.type ?? "text"}
                  inputMode={field.inputMode}
                  autoComplete={field.autoComplete}
                  error={errors[field.name]?.message}
                  className={field.span ? "sm:col-span-2" : undefined}
                  {...form.register(field.name)}
                />
              ))}
            </div>
          </Step>
          <Step index={2} title="Payment">
            <PaymentOptions value={method} onChange={setMethod} payments={config.data?.payments} />
          </Step>
        </div>

        <aside aria-label="Order summary" className="lg:col-span-5">
          <div className="space-y-6 border border-rule p-6 lg:sticky lg:top-32">
            <h2 className="display text-lg">Summary</h2>
            <OrderSummary
              quote={quote.data}
              loading={quote.isFetching}
              coupon={coupon}
              onCoupon={setCoupon}
            />
            <Button
              type="submit"
              size="lg"
              className="w-full"
              loading={order.isPending}
              disabled={!quote.data}
            >
              {method === "COD" ? "Place order" : "Continue to payment"}
              {quote.data && ` · ${formatPrice(quote.data.total)}`}
            </Button>
            {config.data && (
              <p className="text-xs text-muted">
                Try {config.data.coupons.map((c) => c.code).join(", ")}. This is a demo store: no
                orders are shipped.
              </p>
            )}
          </div>
        </aside>
      </form>
    </>
  );
};

export default CheckoutPage;
