import { Link } from "react-router";
import { cn } from "@/lib/cn";

/** The storefront's wordmark with an "Admin" caption, so the two read as one product. */
export const Wordmark = ({
  className,
  linked = true,
}: {
  className?: string;
  linked?: boolean;
}) => {
  const content = (
    <>
      <span className="inline-flex items-start gap-1">
        <span className="display text-lg leading-none tracking-[-0.02em]">TrendTrove</span>
        <span className="mark mt-0.5" aria-hidden />
      </span>
      <span className="caption text-muted">Admin</span>
    </>
  );
  const classes = cn("inline-flex items-center gap-3", className);
  return linked ? (
    <Link to="/" aria-label="TrendTrove Admin, overview" className={classes}>
      {content}
    </Link>
  ) : (
    <span className={classes}>{content}</span>
  );
};
