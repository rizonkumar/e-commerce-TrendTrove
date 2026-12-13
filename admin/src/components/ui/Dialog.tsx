import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./IconButton";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Mono caption above the title, e.g. an order number. */
  caption?: ReactNode;
  /** "modal" is centred; a sheet slides in from an edge. */
  variant?: "modal" | "sheet";
  side?: "right" | "left";
  role?: "dialog" | "alertdialog";
  className?: string;
  children: ReactNode;
  footer?: ReactNode;
}

const placement = {
  modal: "m-auto w-[min(30rem,calc(100vw-2rem))] max-h-[min(44rem,calc(100dvh-2rem))]",
  right: "ml-auto mr-0 h-dvh max-h-dvh w-[min(40rem,100vw)] max-w-none",
  left: "mr-auto ml-0 h-dvh max-h-dvh w-[min(20rem,88vw)]",
} as const;

/**
 * Native <dialog>: focus trapping, Esc, inert background and top-layer stacking
 * for free. Open state stays in React; the element follows it.
 */
export const Dialog = ({
  open,
  onClose,
  title,
  caption,
  variant = "modal",
  side = "right",
  role,
  className,
  children,
  footer,
}: DialogProps) => {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // showModal focuses the first control (the close button). Prefer a marked safe
      // choice, else the dialog itself, so nothing lights up until the user moves.
      const preferred = dialog.querySelector<HTMLElement>("[data-autofocus]");
      (preferred ?? dialog).focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      role={role}
      tabIndex={-1}
      aria-labelledby={titleId}
      data-side={variant === "sheet" ? side : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // A click on the dialog element itself is a click on the backdrop
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        variant,
        "flex-col overflow-hidden border-rule bg-paper p-0 text-ink outline-none backdrop:bg-transparent open:flex",
        variant === "modal" ? "border" : side === "right" ? "border-l" : "border-r",
        placement[variant === "modal" ? "modal" : side],
        className,
      )}
    >
      <header className="flex shrink-0 items-start justify-between gap-4 border-b border-rule py-3 pr-3 pl-5 sm:pl-6">
        <div className="min-w-0 space-y-1 pt-1.5">
          {caption && <p className="caption text-muted">{caption}</p>}
          <h2 id={titleId} className="display text-base leading-tight text-balance">
            {title}
          </h2>
        </div>
        <IconButton icon={Cancel01Icon} label="Close" onClick={onClose} tooltipAlign="end" />
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{open && children}</div>
      {footer && open && (
        <footer className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-rule px-5 py-4 sm:px-6">
          {footer}
        </footer>
      )}
    </dialog>
  );
};
