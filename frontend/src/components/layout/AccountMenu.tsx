import { FavouriteIcon, Logout01Icon, PackageIcon, UserIcon } from "@hugeicons/core-free-icons";
import { useCallback, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { toast } from "sonner";
import { endSession } from "@/features/auth/session";
import { useAuthStore } from "@/features/auth/store";
import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";
import { Tooltip } from "../ui/Tooltip";
import { useDismiss } from "@/lib/use-dismiss";

const itemClass =
  "flex h-11 w-full items-center gap-3 px-4 text-sm text-ink transition-colors hover:bg-surface-2";

export const AccountMenu = () => {
  const user = useAuthStore((state) => state.user);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  if (!user) {
    return (
      <Link
        to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`}
        aria-label="Sign in"
        className="group/tip relative inline-flex size-10 items-center justify-center rounded-xs hover:bg-surface-2"
      >
        <Icon icon={UserIcon} />
        <Tooltip label="Sign in" />
      </Link>
    );
  }

  return (
    <div ref={ref} className="relative">
      <IconButton
        icon={UserIcon}
        label="Account"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      />
      {open && (
        <div
          role="menu"
          className="absolute top-full right-0 z-50 mt-2 w-60 origin-top-right animate-[rise_160ms_var(--ease-out)] border border-rule bg-paper py-2"
        >
          <div className="border-b border-rule px-4 pt-1 pb-3">
            <p className="text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
          <Link role="menuitem" to="/orders" className={itemClass} onClick={close}>
            <Icon icon={PackageIcon} size={18} /> Orders
          </Link>
          <Link role="menuitem" to="/wishlist" className={itemClass} onClick={close}>
            <Icon icon={FavouriteIcon} size={18} /> Wishlist
          </Link>
          <button
            role="menuitem"
            type="button"
            className={itemClass}
            onClick={() => {
              close();
              endSession();
              toast("You've signed out");
            }}
          >
            <Icon icon={Logout01Icon} size={18} /> Sign out
          </button>
        </div>
      )}
    </div>
  );
};
