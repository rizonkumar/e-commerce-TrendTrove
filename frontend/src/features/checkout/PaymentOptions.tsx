import type { IconSvgElement } from "@hugeicons/react";
import { CreditCardIcon, Money03Icon, Wallet01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import type { StoreConfig } from "../orders/api";
import type { PaymentMethod } from "../orders/types";

const OPTIONS: {
  method: PaymentMethod;
  title: string;
  body: string;
  icon: IconSvgElement;
  key: keyof StoreConfig["payments"];
}[] = [
  {
    method: "COD",
    title: "Cash on delivery",
    body: "Pay in cash or UPI when it arrives",
    icon: Money03Icon,
    key: "cod",
  },
  {
    method: "Stripe",
    title: "Card",
    body: "Visa, Mastercard, RuPay via Stripe",
    icon: CreditCardIcon,
    key: "stripe",
  },
  {
    method: "Razorpay",
    title: "UPI, cards and wallets",
    body: "Via Razorpay",
    icon: Wallet01Icon,
    key: "razorpay",
  },
];

interface PaymentOptionsProps {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
  payments: StoreConfig["payments"] | undefined;
}

export const PaymentOptions = ({ value, onChange, payments }: PaymentOptionsProps) => (
  <div role="radiogroup" aria-label="Payment method" className="space-y-2">
    {OPTIONS.map((option) => {
      const enabled = Boolean(payments?.[option.key]);
      const selected = value === option.method;
      return (
        <label
          key={option.method}
          className={cn(
            "flex items-center gap-4 border p-4 transition-colors",
            selected ? "border-ink" : "border-rule",
            enabled ? "cursor-pointer hover:border-ink" : "cursor-not-allowed opacity-55",
          )}
        >
          <input
            type="radio"
            name="payment"
            value={option.method}
            checked={selected}
            disabled={!enabled}
            onChange={() => onChange(option.method)}
            className="peer sr-only"
          />
          {/* Square indicator in the house style; the red mark shows the choice. */}
          <span
            aria-hidden
            className="grid size-5 shrink-0 place-items-center rounded-xs border border-ink/60 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
          >
            {selected && <span className="mark" />}
          </span>
          <Icon icon={option.icon} />
          <span className="flex-1">
            <span className="block text-sm font-medium">{option.title}</span>
            <span className="block text-xs text-muted">
              {enabled ? option.body : "Not enabled on this demo store"}
            </span>
          </span>
        </label>
      );
    })}
  </div>
);
