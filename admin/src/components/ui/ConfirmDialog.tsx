import type { ReactNode } from "react";
import { Button } from "./Button";
import { Dialog } from "./Dialog";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** Replaces window.confirm: a styled alertdialog that focuses the safe choice first. */
export const ConfirmDialog = ({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel = "Keep it",
  tone = "default",
  loading,
  onConfirm,
  onClose,
}: ConfirmDialogProps) => (
  <Dialog
    open={open}
    onClose={() => {
      if (!loading) onClose();
    }}
    title={title}
    role="alertdialog"
    footer={
      <>
        <Button variant="ghost" onClick={onClose} disabled={loading} data-autofocus>
          {cancelLabel}
        </Button>
        <Button
          variant={tone === "danger" ? "danger" : "primary"}
          onClick={onConfirm}
          loading={loading}
        >
          {confirmLabel}
        </Button>
      </>
    }
  >
    <div className="px-5 py-5 text-sm leading-relaxed text-muted sm:px-6">{children}</div>
  </Dialog>
);
