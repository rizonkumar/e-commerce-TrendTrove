import { Chip } from "@/components/ui/Chip";
import { PRICE_BANDS, toggleValue, type Filters, type PriceBand } from "./filters";
import { CATEGORIES, SIZES, TYPES } from "./types";

interface FilterPanelProps {
  filters: Filters;
  update: (patch: Partial<Filters>) => void;
  counts: { categories: Record<string, number>; types: Record<string, number> };
}

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <fieldset className="space-y-3 border-t border-rule pt-4 first:border-t-0 first:pt-0">
    <legend className="caption float-left mb-3 w-full text-muted">{title}</legend>
    <div className="clear-left flex flex-wrap gap-2">{children}</div>
  </fieldset>
);

export const FilterPanel = ({ filters, update, counts }: FilterPanelProps) => (
  <div className="space-y-6">
    <Group title="Category">
      {CATEGORIES.map((category) => (
        <Chip
          key={category}
          selected={filters.categories.includes(category)}
          onClick={() => update({ categories: toggleValue(filters.categories, category) })}
        >
          {category}
          <span className="tabular opacity-60">{counts.categories[category] ?? 0}</span>
        </Chip>
      ))}
    </Group>
    <Group title="Type">
      {TYPES.map((type) => (
        <Chip
          key={type}
          selected={filters.types.includes(type)}
          onClick={() => update({ types: toggleValue(filters.types, type) })}
        >
          {type}
          <span className="tabular opacity-60">{counts.types[type] ?? 0}</span>
        </Chip>
      ))}
    </Group>
    <Group title="Size">
      {SIZES.map((size) => (
        <Chip
          key={size}
          selected={filters.sizes.includes(size)}
          onClick={() => update({ sizes: toggleValue(filters.sizes, size) })}
        >
          {size}
        </Chip>
      ))}
    </Group>
    <Group title="Price">
      {(Object.keys(PRICE_BANDS) as PriceBand[]).map((band) => (
        <Chip
          key={band}
          selected={filters.price === band}
          onClick={() => update({ price: filters.price === band ? null : band })}
        >
          {PRICE_BANDS[band].label}
        </Chip>
      ))}
    </Group>
  </div>
);
