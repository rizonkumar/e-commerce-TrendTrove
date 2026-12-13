import { Menu01Icon } from "@hugeicons/core-free-icons";
import { useState } from "react";
import { Outlet, useLocation } from "react-router";
import { Dialog } from "@/components/ui/Dialog";
import { IconButton } from "@/components/ui/IconButton";
import { AccountPanel } from "./AccountPanel";
import { NavLinks } from "./NavLinks";
import { Wordmark } from "./Wordmark";

/**
 * The signed-in shell: a fixed sidebar from `lg`, and below that a top bar whose menu
 * opens the same navigation in a sheet.
 */
export const AdminLayout = () => {
  const { pathname } = useLocation();
  // The menu belongs to the page it was opened on, so navigating closes it
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const setMenuOpen = (open: boolean) => setMenuPath(open ? pathname : null);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[70] bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>

      <aside
        aria-label="Admin"
        className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-rule bg-paper lg:flex"
      >
        <div className="flex h-18 shrink-0 items-center border-b border-rule px-5">
          <Wordmark />
        </div>
        <nav aria-label="Primary" className="flex-1 overflow-y-auto px-3 py-5">
          <p className="caption mb-2 px-3 text-muted">Manage</p>
          <NavLinks />
        </nav>
        <div className="border-t border-rule p-5">
          <AccountPanel />
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-rule bg-paper/95 pr-2 pl-4 backdrop-blur-sm lg:hidden">
        <Wordmark />
        <IconButton
          icon={Menu01Icon}
          label="Open menu"
          tooltipAlign="end"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        />
      </header>

      <Dialog
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        title="Menu"
        variant="sheet"
        side="left"
        footer={
          <div className="w-full">
            <AccountPanel />
          </div>
        }
      >
        <nav aria-label="Primary" className="px-3 py-4">
          <NavLinks onNavigate={() => setMenuOpen(false)} />
        </nav>
      </Dialog>

      <div className="lg:pl-72">
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-screen-xl px-4 pt-8 pb-16 outline-none sm:px-6 lg:px-10 lg:pt-12"
        >
          <Outlet />
        </main>
      </div>
    </>
  );
};
