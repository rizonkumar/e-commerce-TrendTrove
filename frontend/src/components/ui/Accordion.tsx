import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import type { ReactNode } from "react";
import { Icon } from "./Icon";

interface AccordionItemProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}

/** <details> based: keyboard and screen-reader support with no JS. */
export const AccordionItem = ({ title, children, defaultOpen }: AccordionItemProps) => (
  <details className="group border-b border-rule" open={defaultOpen}>
    <summary className="flex h-14 cursor-pointer list-none items-center justify-between text-sm font-medium [&::-webkit-details-marker]:hidden">
      {title}
      <Icon
        icon={ArrowDown01Icon}
        size={18}
        className="transition-transform duration-200 ease-(--ease-out) group-open:rotate-180"
      />
    </summary>
    <div className="pb-6 text-sm leading-relaxed text-muted">{children}</div>
  </details>
);
