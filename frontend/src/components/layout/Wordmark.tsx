import { Link } from "react-router";
import { cn } from "@/lib/cn";

/** Typographic wordmark: the name in the wide display cut, and the red mark. */
export const Wordmark = ({ className }: { className?: string }) => (
  <Link
    to="/"
    aria-label="TrendTrove home"
    className={cn("inline-flex items-start gap-1", className)}
  >
    <span className="display text-lg leading-none tracking-[-0.02em] sm:text-xl">TrendTrove</span>
    <span className="mark mt-0.5" aria-hidden />
  </Link>
);
