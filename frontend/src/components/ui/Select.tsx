import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { useCallback, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { useDismiss } from "@/lib/use-dismiss";
import { Icon } from "./Icon";

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface SelectProps<T extends string> {
  label: string;
  /** Keep the label for screen readers only, e.g. a sort control beside a count. */
  hideLabel?: boolean;
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  size?: "sm" | "md";
  align?: "start" | "end";
  className?: string;
}

const TYPEAHEAD_RESET_MS = 600;

/**
 * Single-choice listbox (WAI-ARIA "select-only combobox"): a button opens a
 * list that takes focus; arrows, Home/End and typing move the active option,
 * Enter or Space picks it, Escape and Tab close without changing the value.
 */
export const Select = <T extends string>({
  label,
  hideLabel,
  value,
  options,
  onChange,
  size = "md",
  align = "start",
  className,
}: SelectProps<T>) => {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeahead = useRef({ query: "", at: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const selected = options[selectedIndex];

  const close = useCallback((refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  }, []);
  useDismiss(rootRef, open, () => close(false));

  const show = (index = selectedIndex) => {
    setActive(index);
    setOpen(true);
    requestAnimationFrame(() => listRef.current?.focus());
  };

  const pick = (index: number) => {
    const option = options[index];
    if (option && option.value !== value) onChange(option.value);
    close();
  };

  const moveTo = (index: number) => {
    const next = Math.min(options.length - 1, Math.max(0, index));
    setActive(next);
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${next}"]`)
      ?.scrollIntoView({ block: "nearest" });
  };

  const findByTyping = (key: string) => {
    const now = Date.now();
    const state = typeahead.current;
    state.query = (now - state.at > TYPEAHEAD_RESET_MS ? "" : state.query) + key.toLowerCase();
    state.at = now;
    const match = options.findIndex((option) => option.label.toLowerCase().startsWith(state.query));
    if (match >= 0) moveTo(match);
  };

  const onTriggerKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
      event.preventDefault();
      show();
    }
  };

  const onListKey = (event: KeyboardEvent<HTMLUListElement>) => {
    const keys: Record<string, () => void> = {
      ArrowDown: () => moveTo(active + 1),
      ArrowUp: () => moveTo(active - 1),
      Home: () => moveTo(0),
      End: () => moveTo(options.length - 1),
      PageDown: () => moveTo(active + 5),
      PageUp: () => moveTo(active - 5),
      Enter: () => pick(active),
      " ": () => pick(active),
      Escape: () => close(),
    };
    const handler = keys[event.key];
    if (handler) {
      event.preventDefault();
      handler();
    } else if (event.key === "Tab") {
      close(false);
    } else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey) {
      findByTyping(event.key);
    }
  };

  return (
    <div ref={rootRef} className={cn("relative inline-flex flex-col gap-1.5", className)}>
      <span id={`${id}-label`} className={cn("text-sm font-medium", hideLabel && "sr-only")}>
        {label}
      </span>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (open ? close() : show())}
        onKeyDown={onTriggerKey}
        className={cn(
          "inline-flex w-full items-center justify-between gap-3 rounded-xs border bg-paper text-left text-sm transition-colors duration-150",
          open ? "border-ink" : "border-rule hover:border-ink",
          size === "sm" ? "h-9 pr-2.5 pl-3" : "h-11 pr-3 pl-3.5",
        )}
      >
        <span id={`${id}-value`} className="truncate">
          {selected?.label}
        </span>
        <Icon
          icon={ArrowDown01Icon}
          size={16}
          className={cn(
            "shrink-0 text-muted transition-transform duration-200 ease-(--ease-out)",
            open && "rotate-180",
          )}
        />
      </button>
      {open && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={`${id}-label`}
          aria-activedescendant={`${id}-option-${active}`}
          onKeyDown={onListKey}
          className={cn(
            "absolute top-full z-30 mt-1 max-h-72 min-w-full overflow-y-auto rounded-xs border border-ink bg-paper py-1 whitespace-nowrap outline-none",
            "origin-top animate-[pop_160ms_var(--ease-out)] motion-reduce:animate-none",
            align === "end" ? "right-0" : "left-0",
          )}
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            return (
              <li
                key={option.value}
                id={`${id}-option-${index}`}
                data-index={index}
                role="option"
                aria-selected={isSelected}
                onPointerMove={() => setActive(index)}
                onClick={() => pick(index)}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 py-2.5 pr-5 pl-3.5 text-sm",
                  index === active && "bg-surface-2",
                )}
              >
                {/* The brand mark doubles as the selection tick. */}
                <span aria-hidden className={cn("mark", !isSelected && "opacity-0")} />
                {option.label}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
