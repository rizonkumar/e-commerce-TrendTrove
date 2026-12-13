import type { IconSvgElement } from "@hugeicons/react";
import {
  AddSquareIcon,
  DashboardSquare02Icon,
  PackageIcon,
  ShoppingBag02Icon,
} from "@hugeicons/core-free-icons";

export interface NavItem {
  to: string;
  label: string;
  icon: IconSvgElement;
  end?: boolean;
}

export const NAV: readonly NavItem[] = [
  { to: "/", label: "Overview", icon: DashboardSquare02Icon, end: true },
  { to: "/orders", label: "Orders", icon: ShoppingBag02Icon },
  { to: "/products", label: "Products", icon: PackageIcon, end: true },
  { to: "/products/new", label: "Add product", icon: AddSquareIcon },
];
