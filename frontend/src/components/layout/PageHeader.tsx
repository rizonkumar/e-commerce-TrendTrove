import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface PageHeaderProps {
  title: string;
  caption?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/** Top of an inner page: mono caption, wide title, optional supporting text or actions. */
export const PageHeader = ({ title, caption, children, className }: PageHeaderProps) => (
  <header className={cn("space-y-4 pt-10 pb-8 sm:pt-14", className)}>
    {caption && <p className="caption text-muted">{caption}</p>}
    <h1 className="display text-3xl text-balance sm:text-4xl">{title}</h1>
    {children}
  </header>
);
