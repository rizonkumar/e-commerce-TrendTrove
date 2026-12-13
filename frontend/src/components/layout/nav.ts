export const SHOP_LINKS = [
  { label: "New in", to: "/collection?sort=newest" },
  { label: "Women", to: "/collection?category=Women" },
  { label: "Men", to: "/collection?category=Men" },
  { label: "Kids", to: "/collection?category=Kids" },
] as const;

export const INFO_LINKS = [
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
] as const;
