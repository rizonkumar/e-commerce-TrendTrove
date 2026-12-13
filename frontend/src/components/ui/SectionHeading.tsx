import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  title: string;
  /** Mono caption on the left of the rule, e.g. a count or a section index. */
  caption?: string;
  action?: ReactNode;
  as?: "h1" | "h2";
  className?: string;
}

/** The lookbook section header: a full-width ink rule, caption and title. */
export const SectionHeading = ({
  title,
  caption,
  action,
  as: Tag = "h2",
  className,
}: SectionHeadingProps) => (
  <div className={cn("border-t border-ink pt-3", className)}>
    <div className="flex items-end justify-between gap-6">
      <div className="space-y-3">
        {caption && <p className="caption text-muted">{caption}</p>}
        <Tag className="display text-2xl sm:text-3xl">{title}</Tag>
      </div>
      {action && <div className="shrink-0 pb-1">{action}</div>}
    </div>
  </div>
);
