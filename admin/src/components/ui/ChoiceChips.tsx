import { useId } from "react";
import { cn } from "@/lib/cn";

interface ChoiceChipsProps<T extends string> {
  legend: string;
  options: readonly T[];
  value: readonly T[];
  onChange: (value: T[]) => void;
  error?: string;
  hint?: string;
  className?: string;
}

/**
 * Multi-select chips (sizes). Each chip is a visually hidden native checkbox inside its
 * label: Space toggles, Tab moves on, and the fieldset legend names the group.
 * Selection is shown by fill and weight, never colour alone.
 */
export const ChoiceChips = <T extends string>({
  legend,
  options,
  value,
  onChange,
  error,
  hint,
  className,
}: ChoiceChipsProps<T>) => {
  const id = useId();
  const toggle = (option: T) =>
    onChange(
      value.includes(option)
        ? value.filter((item) => item !== option)
        : options.filter((item) => item === option || value.includes(item)),
    );

  return (
    <fieldset
      className={cn("min-w-0 space-y-2", className)}
      aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
      aria-invalid={Boolean(error) || undefined}
    >
      <legend className="mb-1.5 text-sm font-medium text-ink">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = value.includes(option);
          return (
            <label key={option} className="relative">
              <input
                type="checkbox"
                className="peer sr-only"
                checked={checked}
                onChange={() => toggle(option)}
              />
              <span
                className={cn(
                  "inline-flex h-10 min-w-12 cursor-pointer items-center justify-center rounded-xs border px-3.5 font-mono text-xs tracking-wide uppercase transition-colors duration-150 select-none peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent active:translate-y-px",
                  checked
                    ? "border-ink bg-ink font-medium text-paper"
                    : "border-rule text-ink hover:border-ink",
                  error && !checked && "border-danger/60",
                )}
              >
                {option}
              </span>
            </label>
          );
        })}
      </div>
      {error ? (
        <p id={`${id}-error`} className="text-xs text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </fieldset>
  );
};
