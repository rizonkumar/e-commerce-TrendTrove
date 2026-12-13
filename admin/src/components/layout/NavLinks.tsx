import { NavLink } from "react-router";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { NAV } from "./nav";

/** Primary navigation. The current page carries the red mark and aria-current. */
export const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
  <ul className="space-y-0.5">
    {NAV.map((item) => (
      <li key={item.to}>
        <NavLink
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "group flex h-11 items-center gap-3 rounded-xs px-3 text-sm transition-colors duration-150",
              isActive
                ? "bg-surface-2 font-medium text-ink"
                : "text-muted hover:bg-surface hover:text-ink",
            )
          }
        >
          {({ isActive }) => (
            <>
              <Icon icon={item.icon} size={18} className={isActive ? "text-ink" : undefined} />
              <span className="flex-1">{item.label}</span>
              {isActive && <span className="mark" aria-hidden />}
            </>
          )}
        </NavLink>
      </li>
    ))}
  </ul>
);
