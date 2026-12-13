import { ImageNotFound01Icon } from "@hugeicons/core-free-icons";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { resolveImage } from "@/lib/image";
import { Icon } from "./Icon";

/** A product photo in the store's 13:15 frame, with a quiet placeholder when it's missing. */
export const ProductThumb = ({
  src,
  alt = "",
  className,
}: {
  src?: string;
  alt?: string;
  className?: string;
}) => {
  const [failed, setFailed] = useState(false);
  const url = resolveImage(src);
  return (
    <div className={cn("relative aspect-[13/15] shrink-0 overflow-hidden bg-surface-2", className)}>
      {url && !failed ? (
        <img
          src={url}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="size-full object-cover dark:brightness-92"
        />
      ) : (
        <span className="flex size-full items-center justify-center text-muted">
          <Icon icon={ImageNotFound01Icon} size={16} />
        </span>
      )}
    </div>
  );
};
