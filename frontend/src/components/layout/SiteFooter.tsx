import { AUTHOR, SOURCE_URL } from "@/lib/site";
import { Link } from "react-router";
import { INFO_LINKS, SHOP_LINKS } from "./nav";
import { ThemeSwitch } from "./ThemeToggle";

const columns = [
  { title: "Shop", links: SHOP_LINKS },
  {
    title: "Help",
    links: [
      { label: "Track an order", to: "/orders" },
      { label: "Shipping & returns", to: "/about#care" },
      ...INFO_LINKS,
    ],
  },
] as const;

export const SiteFooter = () => (
  <footer className="mt-24 border-t border-ink">
    <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-10">
      <div className="grid gap-12 py-14 md:grid-cols-12">
        <div className="space-y-4 md:col-span-5">
          <p className="display text-3xl leading-none sm:text-4xl">
            Trend
            <br />
            Trove
            <span className="mark ml-1 align-top" aria-hidden />
          </p>
          <p className="max-w-sm text-sm text-muted">
            Everyday clothing for women, men and kids. Fewer, better pieces, shipped from India.
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="space-y-4 md:col-span-2">
            <p className="caption text-muted">{column.title}</p>
            <ul className="space-y-2.5 text-sm">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="link-underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="space-y-4 md:col-span-3">
          <p className="caption text-muted">Theme</p>
          <ThemeSwitch />
        </div>
      </div>
      <div className="caption flex flex-col gap-2 border-t border-rule py-6 text-muted sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} TrendTrove · Demo store, no real orders are shipped</p>
        <p>
          Built by{" "}
          <a
            href={AUTHOR.site}
            target="_blank"
            rel="noreferrer"
            className="link-underline text-ink"
          >
            {AUTHOR.name}
          </a>{" "}
          ·{" "}
          <a href={SOURCE_URL} target="_blank" rel="noreferrer" className="link-underline text-ink">
            Source
          </a>
        </p>
      </div>
    </div>
  </footer>
);
