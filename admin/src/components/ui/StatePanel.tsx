import type { IconSvgElement } from "@hugeicons/react";
import { Alert02Icon, RefreshIcon } from "@hugeicons/core-free-icons";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./Button";
import { Icon } from "./Icon";

interface StatePanelProps {
  icon: IconSvgElement;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
  tone?: "neutral" | "danger";
}

/** Shared layout for empty and error states. */
export const StatePanel = ({
  icon,
  title,
  children,
  action,
  className,
  tone = "neutral",
}: StatePanelProps) => (
  <div
    className={cn(
      "flex flex-col items-start gap-4 border border-dashed border-rule px-6 py-10 sm:px-10 sm:py-14",
      className,
    )}
  >
    <Icon icon={icon} size={28} className={tone === "danger" ? "text-danger" : "text-muted"} />
    <div className="max-w-md space-y-2">
      <h2 className="display text-lg">{title}</h2>
      {children && <div className="text-sm text-muted">{children}</div>}
    </div>
    {action && <div className="flex flex-wrap gap-3 pt-1">{action}</div>}
  </div>
);

export const EmptyState = StatePanel;

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
}

export const ErrorState = ({
  title = "This didn't load",
  message,
  onRetry,
  retrying,
  className,
}: ErrorStateProps) => (
  <StatePanel
    icon={Alert02Icon}
    tone="danger"
    title={title}
    className={className}
    action={
      onRetry && (
        <Button variant="secondary" onClick={onRetry} loading={retrying}>
          {!retrying && <Icon icon={RefreshIcon} size={16} />}
          Try again
        </Button>
      )
    }
  >
    <p role="alert">{message}</p>
  </StatePanel>
);
