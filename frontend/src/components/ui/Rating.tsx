import { StarIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

interface RatingProps {
  value: number;
  count?: number;
  size?: number;
  className?: string;
}

/** Five stars, filled by clipping, so 4.3 reads as 4.3. */
export const Rating = ({ value, count, size = 14, className }: RatingProps) => {
  const width = `${Math.max(0, Math.min(5, value)) * 20}%`;
  const stars = (filled: boolean) =>
    Array.from({ length: 5 }, (_, index) => (
      <Icon key={index} icon={StarIcon} size={size} className={filled ? "fill-current" : ""} />
    ));

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="relative inline-flex text-ink/25" aria-hidden>
        {stars(false)}
        <span className="absolute inset-0 inline-flex overflow-hidden text-ink" style={{ width }}>
          {stars(true)}
        </span>
      </span>
      <span className="sr-only">{`Rated ${value.toFixed(1)} out of 5`}</span>
      {count !== undefined && (
        <span className="caption tabular text-muted" aria-label={`${count} reviews`}>
          {value.toFixed(1)} · {count}
        </span>
      )}
    </span>
  );
};
