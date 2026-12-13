import { Chip } from "./Chip";

interface FilterChipsProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  counts?: Partial<Record<T, number>>;
  onChange: (value: T) => void;
}

/** A single-choice row of chips that scrolls sideways on small screens instead of wrapping. */
export const FilterChips = <T extends string>({
  label,
  options,
  value,
  counts,
  onChange,
}: FilterChipsProps<T>) => (
  <div
    role="group"
    aria-label={label}
    className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"
  >
    <div className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
      {options.map((option) => (
        <Chip
          key={option.value}
          selected={value === option.value}
          count={counts?.[option.value]}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Chip>
      ))}
    </div>
  </div>
);
