import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./IconButton";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** "modal" is centred; a sheet slides from an edge. */
  variant?: "modal" | "sheet";
  side?: "right" | "left" | "bottom";
  className?: string;
  /** Hide the visible title bar (the title is still announced). */
  bare?: boolean;
  children: ReactNode;
  footer?: ReactNode;
}

const placement = {
  modal: "m-auto w-[min(36rem,calc(100vw-2rem))] max-h-[min(44rem,calc(100dvh-2rem))]",
  right: "ml-auto mr-0 h-dvh max-h-dvh w-[min(28rem,100vw)]",
  left: "mr-auto ml-0 h-dvh max-h-dvh w-[min(22rem,88vw)]",
  bottom: "mt-auto mb-0 w-full max-w-none max-h-[88dvh]",
} as const;

/**
 * Native <dialog>: focus trapping, Esc, inert background and top-layer stacking
 * for free. Open state stays in React; the element follows it.
 */
export const Dialog = ({
  open,
  onClose,
  title,
  variant = "modal",
  side = "right",
  className,
  bare = false,
  children,
  footer,
}: DialogProps) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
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
        "flex-col overflow-hidden border border-rule bg-paper p-0 text-ink backdrop:bg-transparent open:flex",
        placement[variant === "modal" ? "modal" : side],
        className,
      )}
    >
      {!bare && (
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-rule pr-3 pl-5">
          <h2 className="display text-sm">{title}</h2>
          <IconButton icon={Cancel01Icon} label="Close" tooltip={false} onClick={onClose} />
        </header>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{open && children}</div>
      {footer && open && <footer className="shrink-0 border-t border-rule">{footer}</footer>}
    </dialog>
  );
};
