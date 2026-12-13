import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { controlClass, describedBy } from "./field-styles";

interface FieldShellProps {
  id: string;
  label: string;
  hideLabel?: boolean;
  error?: string;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
  /** Render the label as plain text (for custom controls labelled with aria-labelledby). */
  labelId?: string;
}

export const FieldShell = ({
  id,
  label,
  hideLabel,
  error,
  hint,
  className,
  children,
  labelId,
}: FieldShellProps) => (
  <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
    <label
      id={labelId}
      htmlFor={id}
      className={cn("text-sm font-medium text-ink", hideLabel && "sr-only")}
    >
      {label}
    </label>
    {children}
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
  </div>
);

interface InputFieldProps extends ComponentProps<"input"> {
  label: string;
  hideLabel?: boolean;
  error?: string;
  hint?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
}

export const InputField = ({
  label,
  hideLabel,
  error,
  hint,
  leading,
  trailing,
  className,
  id: idProp,
  ...props
}: InputFieldProps) => {
  const generated = useId();
  const id = idProp ?? generated;
  return (
    <FieldShell
      id={id}
      label={label}
      hideLabel={hideLabel}
      error={error}
      hint={hint}
      className={className}
    >
      <div className="relative">
        {leading && (
          <div className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-muted">
            {leading}
          </div>
        )}
        <input
          id={id}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy(id, error, hint)}
          className={cn(
            controlClass,
            "h-11 [&::-webkit-search-cancel-button]:appearance-none",
            Boolean(leading) && "pl-10",
            Boolean(trailing) && "pr-12",
          )}
          {...props}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-0.5 flex items-center">{trailing}</div>
        )}
      </div>
    </FieldShell>
  );
};

interface TextareaFieldProps extends ComponentProps<"textarea"> {
  label: string;
  error?: string;
  hint?: ReactNode;
}

export const TextareaField = ({
  label,
  error,
  hint,
  className,
  id: idProp,
  ...props
}: TextareaFieldProps) => {
  const generated = useId();
  const id = idProp ?? generated;
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} className={className}>
      <textarea
        id={id}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(controlClass, "min-h-32 resize-y py-2.5 leading-relaxed")}
        {...props}
      />
    </FieldShell>
  );
};
