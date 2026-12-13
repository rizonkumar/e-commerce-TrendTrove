import { Image01Icon } from "@hugeicons/core-free-icons";
import { useState, type ImgHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { resolveImage } from "@/lib/image";
import { Icon } from "../ui/Icon";

interface ProductImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src: string | undefined;
  alt: string;
  /** Eager-load images above the fold. */
  priority?: boolean;
  frameClassName?: string;
}

/** Every product photo sits in the same 13:15 frame, on the surface tone, with a fallback. */
export const ProductImage = ({
  src,
  alt,
  priority = false,
  className,
  frameClassName,
  ...props
}: ProductImageProps) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={cn("relative aspect-[13/15] overflow-hidden bg-surface", frameClassName)}>
      {failed || !src ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted">
          <Icon icon={Image01Icon} size={24} />
          <span className="caption">Image unavailable</span>
        </div>
      ) : (
        <img
          src={resolveImage(src)}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            "size-full object-cover transition-opacity duration-300 dark:brightness-[0.92]",
            loaded ? "opacity-100" : "opacity-0",
            className,
          )}
          {...props}
        />
      )}
      {!loaded && !failed && src && <div aria-hidden className="skeleton absolute inset-0" />}
    </div>
  );
};
