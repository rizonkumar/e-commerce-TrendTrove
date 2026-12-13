import { useState } from "react";
import { ProductImage } from "@/components/product/ProductImage";
import { cn } from "@/lib/cn";

interface GalleryProps {
  images: string[];
  name: string;
}

/** Main image with thumbnails beside it (desktop) or below it (mobile). */
export const Gallery = ({ images, name }: GalleryProps) => {
  const [index, setIndex] = useState(0);
  const current = images[index] ?? images[0];

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight") setIndex((value) => (value + 1) % images.length);
    if (event.key === "ArrowLeft") setIndex((value) => (value - 1 + images.length) % images.length);
  };

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {images.length > 1 && (
        <div
          role="tablist"
          aria-label="Product images"
          onKeyDown={onKeyDown}
          className="no-scrollbar flex gap-3 overflow-x-auto md:w-20 md:flex-col"
        >
          {images.map((image, position) => (
            <button
              key={image}
              type="button"
              role="tab"
              aria-selected={position === index}
              aria-label={`Image ${position + 1} of ${images.length}`}
              tabIndex={position === index ? 0 : -1}
              onClick={() => setIndex(position)}
              className={cn(
                "w-16 shrink-0 border transition-colors md:w-full",
                position === index
                  ? "border-ink"
                  : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              <ProductImage src={image} alt="" />
            </button>
          ))}
        </div>
      )}
      <div className="flex-1" role="tabpanel">
        <ProductImage src={current} alt={`${name}, image ${index + 1}`} priority />
      </div>
    </div>
  );
};
