import type { ReactNode } from "react";

/** Shared look of every text-like control, including the Select trigger. */
export const controlClass =
  "w-full rounded-xs border border-rule bg-paper px-3.5 text-base text-ink transition-colors duration-150 placeholder:text-muted hover:border-muted focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-rule sm:text-sm";

/** The id of the message that describes a field: its error, else its hint. */
export const describedBy = (id: string, error?: string, hint?: ReactNode) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;
