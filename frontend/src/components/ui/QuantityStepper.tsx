import { MinusSignIcon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label: string;
  size?: "sm" | "md";
  disabled?: boolean;
}

export const QuantityStepper = ({
  value,
  onChange,
  min = 1,
  max = 10,
  label,
  size = "md",
  disabled,
}: QuantityStepperProps) => {
  const step =
    "inline-flex h-full items-center justify-center text-ink transition-colors hover:bg-surface-2 disabled:text-muted/50 disabled:hover:bg-transparent";
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex items-stretch rounded-xs border border-rule",
        size === "sm" ? "h-9" : "h-11",
      )}
    >
      <button
        type="button"
        className={cn(step, size === "sm" ? "w-8" : "w-11")}
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <Icon icon={MinusSignIcon} size={14} />
      </button>
      <output
        aria-live="polite"
        className={cn(
          "tabular flex items-center justify-center font-mono text-sm",
          size === "sm" ? "w-7" : "w-10",
        )}
      >
        {value}
      </output>
      <button
        type="button"
        className={cn(step, size === "sm" ? "w-8" : "w-11")}
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <Icon icon={PlusSignIcon} size={14} />
      </button>
    </div>
  );
};
