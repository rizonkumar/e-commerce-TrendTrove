import { NavLink } from "react-router";
import { ShopLink } from "./ShopLink";
import { useUiStore } from "@/app/ui-store";
import { useAuthStore } from "@/features/auth/store";
import { Dialog } from "../ui/Dialog";
import { INFO_LINKS, SHOP_LINKS } from "./nav";
import { ThemeSwitch } from "./ThemeToggle";

export const MobileMenu = () => {
  const { overlay, close } = useUiStore();
  const user = useAuthStore((state) => state.user);

  const account = user
    ? [
        { label: "Orders", to: "/orders" },
        { label: "Wishlist", to: "/wishlist" },
      ]
    : [
        { label: "Sign in", to: "/login" },
        { label: "Wishlist", to: "/wishlist" },
      ];

  return (
    <Dialog open={overlay === "menu"} onClose={close} title="Menu" variant="sheet" side="left">
      <nav aria-label="Mobile" className="flex flex-col gap-10 px-5 py-8">
        <ul className="space-y-1">
          {SHOP_LINKS.map((link) => (
            <li key={link.label}>
              <ShopLink
                to={link.to}
                onClick={close}
                className="display block py-2 text-2xl aria-[current=page]:text-accent"
              >
                {link.label}
              </ShopLink>
            </li>
          ))}
        </ul>
        <div className="space-y-3 border-t border-rule pt-6">
          <p className="caption text-muted">{user ? `Signed in as ${user.name}` : "Account"}</p>
          <ul className="space-y-1">
            {[...account, ...INFO_LINKS].map((link) => (
              <li key={link.label}>
                <NavLink to={link.to} onClick={close} className="block py-2 text-base">
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-3 border-t border-rule pt-6">
          <p className="caption text-muted">Theme</p>
          <ThemeSwitch />
        </div>
      </nav>
    </Dialog>
  );
};
