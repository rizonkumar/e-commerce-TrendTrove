import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  title: string;
  caption?: ReactNode;
  action?: ReactNode;
  id?: string;
  className?: string;
}

/** A section inside a page: caption and title, with an optional action on the right. */
export const SectionHeading = ({ title, caption, action, id, className }: SectionHeadingProps) => (
  <div className={cn("flex items-end justify-between gap-4 pb-4", className)}>
    <div className="min-w-0 space-y-1.5">
      {caption && <p className="caption text-muted">{caption}</p>}
      <h2 id={id} className="display text-base sm:text-lg">
        {title}
      </h2>
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);
