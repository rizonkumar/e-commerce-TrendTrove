import { FavouriteIcon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { useIsSaved, useWishlistStore } from "@/features/wishlist/store";
import { Icon } from "../ui/Icon";

interface WishlistButtonProps {
  productId: string;
  productName: string;
  variant?: "overlay" | "inline";
  className?: string;
}

export const WishlistButton = ({
  productId,
  productName,
  variant = "overlay",
  className,
}: WishlistButtonProps) => {
  const saved = useIsSaved(productId);
  const toggle = useWishlistStore((state) => state.toggle);

  const onClick = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const added = toggle(productId);
    toast(added ? "Saved to your wishlist" : "Removed from your wishlist", {
      description: productName,
    });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${productName} from wishlist` : `Save ${productName} to wishlist`}
      className={cn(
        "inline-flex items-center justify-center transition-colors duration-150",
        variant === "overlay"
          ? "size-10 bg-paper/85 text-ink hover:bg-paper"
          : "size-11 shrink-0 rounded-xs border border-rule hover:border-ink",
        className,
      )}
    >
      <Icon
        icon={FavouriteIcon}
        size={18}
        className={cn("transition-colors", saved && "fill-accent text-accent")}
      />
    </button>
  );
};
