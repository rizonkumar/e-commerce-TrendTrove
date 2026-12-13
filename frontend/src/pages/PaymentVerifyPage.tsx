import { Alert02Icon } from "@hugeicons/core-free-icons";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { ButtonLink } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { StatePanel } from "@/components/ui/StatePanel";
import { refreshCart } from "@/features/cart/actions";
import { verifyStripe } from "@/features/orders/api";
import { getErrorMessage } from "@/lib/api";
import { useDocumentTitle } from "@/lib/use-document-title";

/** Stripe sends the shopper back here; confirm the session server-side. */
const PaymentVerifyPage = () => {
  useDocumentTitle("Confirming payment");
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);
  const orderId = params.get("orderId");
  const sessionId = params.get("sessionId");

  useEffect(() => {
    if (started.current || !orderId || !sessionId) return;
    started.current = true;
    verifyStripe(orderId, sessionId)
      .then(async () => {
        await refreshCart();
        void navigate(`/orders/${orderId}?placed=1`, { replace: true });
      })
      .catch((reason: unknown) =>
        setError(getErrorMessage(reason, "We couldn't confirm your payment")),
      );
  }, [orderId, sessionId, navigate]);

  if (error || !orderId || !sessionId) {
    return (
      <StatePanel
        icon={Alert02Icon}
        tone="danger"
        title="Payment not confirmed"
        className="mt-10"
        action={<ButtonLink to="/checkout">Back to checkout</ButtonLink>}
      >
        {error ?? "This link is missing payment details."} If you were charged, the order will
        appear in your orders.
      </StatePanel>
    );
  }

  return (
    <div role="status" className="flex items-center gap-3 py-24 text-muted">
      <Spinner /> Confirming your payment…
    </div>
  );
};

export default PaymentVerifyPage;
