import { Link, useLocation, type LinkProps } from "react-router";

/**
 * A link that is "current" when the path matches and every query parameter
 * in `to` is present in the URL. NavLink ignores the query string, which
 * would mark every /collection?… link active at once.
 */
const useIsCurrent = (to: string) => {
  const location = useLocation();
  const target = new URL(to, "https://x.local");
  if (target.pathname !== location.pathname) return false;
  const current = new URLSearchParams(location.search);
  const wanted = [...target.searchParams.entries()];
  if (wanted.length === 0) return current.size === 0;
  return wanted.every(([key, value]) => current.get(key) === value);
};

export const ShopLink = ({ to, ...props }: Omit<LinkProps, "to"> & { to: string }) => {
  const current = useIsCurrent(to);
  return <Link to={to} aria-current={current ? "page" : undefined} {...props} />;
};
