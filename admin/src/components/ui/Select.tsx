import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { controlClass, describedBy } from "./field-styles";
import { Icon } from "./Icon";

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  /** Secondary text under the label, e.g. what choosing it will do. */
  description?: string;
  disabled?: boolean;
}

interface SelectProps<T extends string> {
  label: string;
  hideLabel?: boolean;
  options: readonly SelectOption<T>[];
  value: T | null | undefined;
  onChange: (value: T) => void;
  onBlur?: () => void;
  placeholder?: string;
  error?: string;
  hint?: ReactNode;
  disabled?: boolean;
  size?: "sm" | "md";
  /** Text before the value inside the trigger, e.g. "Sort". */
  prefix?: string;
  className?: string;
  id?: string;
}

const TYPEAHEAD_RESET_MS = 500;
const OPTION_HEIGHT = 44;

/**
 * Select-only combobox (WAI-ARIA 1.2): focus stays on the trigger and the active
 * option is announced through aria-activedescendant. Arrows, Home/End, PageUp/Down,
 * typeahead, Enter/Space to choose, Esc to close, Tab to choose and move on.
 */
export const Select = <T extends string>({
  label,
  hideLabel,
  options,
  value,
  onChange,
  onBlur,
  placeholder = "Choose…",
  error,
  hint,
  disabled,
  size = "md",
  prefix,
  className,
  id: idProp,
}: SelectProps<T>) => {
  const generated = useId();
  const id = idProp ?? generated;
  const listId = `${id}-listbox`;
  const labelId = `${id}-label`;
  const optionId = (index: number) => `${id}-option-${index}`;

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const typeahead = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [placement, setPlacement] = useState<"below" | "above">("below");

  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = options[selectedIndex];
  const enabled = (index: number) => {
    const option = options[index];
    return option !== undefined && !option.disabled;
  };

  /** The next enabled index from `start` in `direction`, or `start` when there is none. */
  const step = (start: number, direction: 1 | -1) => {
    for (let index = start + direction; index >= 0 && index < options.length; index += direction) {
      if (enabled(index)) return index;
    }
    return start;
  };
  const first = () => step(-1, 1);
  const last = () => step(options.length, -1);

  const show = (index: number) => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const needed = Math.min(options.length * OPTION_HEIGHT + 8, 288);
      const below = window.innerHeight - rect.bottom;
      setPlacement(below < needed && rect.top > below ? "above" : "below");
    }
    setActive(index);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  const choose = (index: number) => {
    const option = options[index];
    if (option && !option.disabled) onChange(option.value);
    close();
  };

  // Close on a pointer press outside the control
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) close();
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  // Keep the active option in view while moving through a long list
  useEffect(() => {
    if (open && active >= 0) {
      document.getElementById(optionId(active))?.scrollIntoView({ block: "nearest" });
    }
    // optionId only depends on `id`, which is stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, active]);

  const matchTypeahead = (key: string) => {
    const now = Date.now();
    const buffer =
      now - typeahead.current.at > TYPEAHEAD_RESET_MS ? key : typeahead.current.text + key;
    typeahead.current = { text: buffer, at: now };
    const from = open ? active : selectedIndex;
    const ordered = [...options.keys()].map((_, offset) => (from + 1 + offset) % options.length);
    // Repeating one letter cycles through options that start with it
    const query = buffer.split("").every((char) => char === buffer[0]) ? key : buffer;
    return ordered.find(
      (index) =>
        enabled(index) && options[index]?.label.toLowerCase().startsWith(query.toLowerCase()),
    );
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const { key } = event;
    if (key.length === 1 && key !== " " && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const match = matchTypeahead(key);
      if (match !== undefined) {
        if (open) setActive(match);
        else show(match);
      }
      return;
    }

    if (!open) {
      const opens: Record<string, () => number> = {
        ArrowDown: () => (selectedIndex >= 0 ? selectedIndex : first()),
        ArrowUp: () => (selectedIndex >= 0 ? selectedIndex : last()),
        Enter: () => (selectedIndex >= 0 ? selectedIndex : first()),
        " ": () => (selectedIndex >= 0 ? selectedIndex : first()),
        Home: first,
        End: last,
      };
      const target = opens[key];
      if (target) {
        event.preventDefault();
        show(target());
      }
      return;
    }

    const moves: Record<string, () => number> = {
      ArrowDown: () => step(active, 1),
      ArrowUp: () => step(active, -1),
      Home: first,
      End: last,
      PageDown: () => Math.min(step(active + 9, 1), last()),
      PageUp: () => Math.max(step(active - 9, -1), first()),
    };
    const move = moves[key];
    if (move) {
      event.preventDefault();
      setActive(move());
      return;
    }
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      choose(active);
    } else if (key === "Escape") {
      // Keep Esc from also closing a surrounding dialog
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (key === "Tab") {
      choose(active);
    }
  };

  return (
    <div ref={rootRef} className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <span
        id={labelId}
        className={cn("text-sm font-medium text-ink", hideLabel && "sr-only")}
        onClick={() => triggerRef.current?.focus()}
      >
        {label}
      </span>
      <div className="relative">
        <button
          ref={triggerRef}
          id={id}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-labelledby={labelId}
          aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy(id, error, hint)}
          disabled={disabled}
          onClick={() => (open ? close() : show(selectedIndex >= 0 ? selectedIndex : first()))}
          onKeyDown={onKeyDown}
          onBlur={() => {
            onBlur?.();
          }}
          className={cn(
            controlClass,
            "flex items-center gap-2 pr-2.5 text-left",
            size === "sm" ? "h-10" : "h-11",
            open && "border-ink",
          )}
        >
          {prefix && <span className="caption shrink-0 text-muted">{prefix}</span>}
          <span className={cn("min-w-0 flex-1 truncate", !selected && "text-muted")}>
            {selected?.label ?? placeholder}
          </span>
          <Icon
            icon={ArrowDown01Icon}
            size={18}
            className={cn(
              "text-muted transition-transform duration-200 ease-(--ease-out)",
              open && "rotate-180",
            )}
          />
        </button>

        <ul
          id={listId}
          role="listbox"
          aria-labelledby={labelId}
          tabIndex={-1}
          hidden={!open}
          className={cn(
            "pop-in absolute inset-x-0 z-40 max-h-72 overflow-y-auto overscroll-contain rounded-xs border border-ink bg-paper p-1",
            placement === "below" ? "top-full mt-1" : "bottom-full mb-1",
          )}
        >
          {options.map((option, index) => {
            const isSelected = index === selectedIndex;
            return (
              <li
                key={option.value}
                id={optionId(index)}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled || undefined}
                // Keep focus on the trigger so the listbox stays announced
                onPointerDown={(event) => event.preventDefault()}
                onPointerMove={() => {
                  if (!option.disabled && active !== index) setActive(index);
                }}
                onClick={() => {
                  if (option.disabled) return;
                  choose(index);
                  triggerRef.current?.focus();
                }}
                className={cn(
                  "flex min-h-10 cursor-pointer items-center gap-3 rounded-xs px-3 py-2 text-sm",
                  index === active && "bg-surface-2",
                  option.disabled && "cursor-not-allowed text-muted/60",
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className={cn("block", isSelected && "font-medium")}>{option.label}</span>
                  {option.description && (
                    <span className="block text-xs text-muted">{option.description}</span>
                  )}
                </span>
                {isSelected && <Icon icon={Tick02Icon} size={16} />}
              </li>
            );
          })}
        </ul>
      </div>

      {error ? (
        <p id={`${id}-error`} className="text-xs text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
};
