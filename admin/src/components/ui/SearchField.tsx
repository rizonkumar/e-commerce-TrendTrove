import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";
import { InputField } from "./Field";

interface SearchFieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

/** A search box with a styled clear button in place of the browser's own. */
export const SearchField = ({
  label,
  placeholder,
  value,
  onChange,
  className,
}: SearchFieldProps) => (
  <InputField
    type="search"
    label={label}
    hideLabel
    placeholder={placeholder}
    value={value}
    onChange={(event) => onChange(event.target.value)}
    onKeyDown={(event) => {
      if (event.key === "Escape" && value) {
        event.preventDefault();
        onChange("");
      }
    }}
    autoComplete="off"
    spellCheck={false}
    className={className}
    leading={<Icon icon={Search01Icon} size={18} />}
    trailing={
      value ? (
        <IconButton
          icon={Cancel01Icon}
          label="Clear search"
          size={16}
          onClick={() => onChange("")}
        />
      ) : undefined
    }
  />
);
