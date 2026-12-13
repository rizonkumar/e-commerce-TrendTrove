import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const control =
  "w-full rounded-xs border border-rule bg-paper px-3.5 text-base text-ink transition-colors duration-150 placeholder:text-muted/70 hover:border-muted focus-visible:border-ink focus-visible:outline-none aria-invalid:border-danger disabled:opacity-50";

interface FieldShellProps {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
}

const FieldShell = ({ id, label, error, hint, className, children }: FieldShellProps) => (
  <div className={cn("flex flex-col gap-1.5", className)}>
    <label htmlFor={id} className="text-sm font-medium text-ink">
      {label}
    </label>
    {children}
    {error ? (
      <p id={`${id}-error`} className="text-xs text-danger" role="alert">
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
  error?: string;
  hint?: ReactNode;
  trailing?: ReactNode;
}

export const InputField = ({
  label,
  error,
  hint,
  trailing,
  className,
  id: idProp,
  ...props
}: InputFieldProps) => {
  const generated = useId();
  const id = idProp ?? generated;
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} className={className}>
      <div className="relative">
        <input
          id={id}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={cn(control, "h-11", trailing && "pr-12")}
          {...props}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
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
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={cn(control, "min-h-28 py-2.5 leading-relaxed")}
        {...props}
      />
    </FieldShell>
  );
};
