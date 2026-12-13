import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface PageHeaderProps {
  title: string;
  caption?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/** Top of a page: mono caption, wide title, supporting text and actions over an ink rule. */
export const PageHeader = ({
  title,
  caption,
  description,
  actions,
  className,
}: PageHeaderProps) => (
  <header
    className={cn(
      "flex flex-col gap-5 border-b border-ink pb-6 sm:flex-row sm:items-end sm:justify-between",
      className,
    )}
  >
    <div className="min-w-0 space-y-3">
      {caption && <p className="caption text-muted">{caption}</p>}
      <h1 className="display text-2xl text-balance sm:text-3xl">{title}</h1>
      {description && <p className="max-w-prose text-sm text-muted">{description}</p>}
    </div>
    {actions && <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>}
  </header>
);
