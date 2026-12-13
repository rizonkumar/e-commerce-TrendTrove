import {
  FavouriteIcon,
  Menu01Icon,
  Search01Icon,
  ShoppingBag01Icon,
} from "@hugeicons/core-free-icons";
import { Link } from "react-router";
import { useUiStore } from "@/app/ui-store";
import { useCartCount } from "@/features/cart/store";
import { useWishlistStore } from "@/features/wishlist/store";
import { formatPrice } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shipping";
import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";
import { Tooltip } from "../ui/Tooltip";
import { AccountMenu } from "./AccountMenu";
import { SHOP_LINKS } from "./nav";
import { ShopLink } from "./ShopLink";
import { ThemeToggle } from "./ThemeToggle";
import { Wordmark } from "./Wordmark";

export const SiteHeader = () => {
  const open = useUiStore((state) => state.open);
  const count = useCartCount();
  const saved = useWishlistStore((state) => state.ids.length);

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur-sm supports-[backdrop-filter]:bg-paper/85">
      <div className="caption flex h-8 items-center justify-center gap-6 border-b border-rule text-muted">
        <span>Free shipping over {formatPrice(FREE_SHIPPING_THRESHOLD)}</span>
        <span className="hidden sm:inline" aria-hidden>
          ·
        </span>
        <span className="hidden sm:inline">30-day exchanges</span>
        <span className="hidden md:inline" aria-hidden>
          ·
        </span>
        <span className="hidden md:inline">Cash on delivery</span>
      </div>
      <div className="border-b border-rule">
        <div className="mx-auto grid h-16 max-w-screen-2xl grid-cols-[auto_1fr_auto] items-center gap-2 px-4 sm:grid-cols-[1fr_auto_1fr] sm:gap-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-1">
            <IconButton
              icon={Menu01Icon}
              label="Open menu"
              className="-ml-2 lg:hidden"
              onClick={() => open("menu")}
            />
            <nav aria-label="Shop" className="hidden lg:block">
              <ul className="flex items-center gap-7 text-sm">
                {SHOP_LINKS.map((link) => (
                  <li key={link.label}>
                    <ShopLink to={link.to} className="link-underline py-1">
                      {link.label}
                    </ShopLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Phones have no room to centre it beside the signed-in icons. */}
          <Wordmark className="justify-self-start sm:justify-self-auto" />

          <div className="flex items-center justify-end gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => open("search")}
              className="hidden h-10 items-center gap-3 rounded-xs border border-rule pr-2 pl-3 text-sm text-muted transition-colors hover:border-ink hover:text-ink md:inline-flex"
            >
              <Icon icon={Search01Icon} size={16} />
              Search
              <kbd className="caption rounded-xs border border-rule px-1.5 py-0.5 text-[10px]">
                ⌘K
              </kbd>
            </button>
            <IconButton
              icon={Search01Icon}
              label="Search"
              className="md:hidden"
              onClick={() => open("search")}
            />
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            <AccountMenu />
            <Link
              to="/wishlist"
              aria-label={saved ? `Wishlist (${saved})` : "Wishlist"}
              className="group/tip relative hidden size-10 items-center justify-center rounded-xs hover:bg-surface-2 sm:inline-flex"
            >
              <Icon icon={FavouriteIcon} />
              <Tooltip label="Wishlist" />
            </Link>
            <IconButton
              icon={ShoppingBag01Icon}
              label="Bag"
              badge={count}
              tooltipAlign="end"
              className="sm:-mr-2"
              onClick={() => open("cart")}
            />
          </div>
        </div>
      </div>
    </header>
  );
};
