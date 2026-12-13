import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SwitchProps extends Omit<ComponentProps<"input">, "type"> {
  label: string;
  description?: ReactNode;
}

/**
 * An on/off switch. A visually hidden native checkbox (role="switch") does the work,
 * so it submits, focuses and announces like any form control.
 */
export const Switch = ({ label, description, className, id: idProp, ...props }: SwitchProps) => {
  const generated = useId();
  const id = idProp ?? generated;
  return (
    <label
      htmlFor={id}
      className={cn(
        "group flex cursor-pointer items-start justify-between gap-4 rounded-xs border border-rule p-4 transition-colors duration-150 hover:border-muted has-checked:border-ink has-disabled:cursor-not-allowed has-disabled:opacity-50",
        className,
      )}
    >
      <span className="min-w-0 space-y-0.5">
        <span className="block text-sm font-medium text-ink">{label}</span>
        {description && (
          <span id={`${id}-description`} className="block text-xs text-muted">
            {description}
          </span>
        )}
      </span>
      <input
        id={id}
        type="checkbox"
        role="switch"
        aria-describedby={description ? `${id}-description` : undefined}
        className="peer sr-only"
        {...props}
      />
      <span
        aria-hidden
        className="relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-muted bg-surface-2 transition-colors duration-150 peer-checked:border-ink peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent peer-checked:[&>span]:translate-x-5 peer-checked:[&>span]:bg-paper"
      >
        <span className="ml-0.5 size-4.5 rounded-full bg-muted transition-transform duration-200 ease-(--ease-out)" />
      </span>
    </label>
  );
};
