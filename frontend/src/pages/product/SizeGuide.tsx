import { RulerIcon } from "@hugeicons/core-free-icons";
import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";

// Body measurements in centimetres (chest, waist)
const ROWS = [
  ["S", "86–91", "71–76"],
  ["M", "91–97", "76–81"],
  ["L", "97–102", "81–86"],
  ["XL", "102–107", "86–91"],
  ["XXL", "107–112", "91–97"],
] as const;

export const SizeGuide = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="link-underline inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink"
      >
        <Icon icon={RulerIcon} size={14} /> Size guide
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Size guide">
        <div className="space-y-4 p-5">
          <p className="text-sm text-muted">
            Body measurements in centimetres. Between sizes? Size up for a relaxed fit.
          </p>
          <table className="w-full text-sm">
            <thead>
              <tr className="caption border-b border-ink text-left text-muted">
                <th scope="col" className="py-2 font-normal">
                  Size
                </th>
                <th scope="col" className="py-2 text-right font-normal">
                  Chest
                </th>
                <th scope="col" className="py-2 text-right font-normal">
                  Waist
                </th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([size, chest, waist]) => (
                <tr key={size} className="border-b border-rule">
                  <th scope="row" className="py-2.5 text-left font-mono font-medium">
                    {size}
                  </th>
                  <td className="tabular py-2.5 text-right font-mono">{chest}</td>
                  <td className="tabular py-2.5 text-right font-mono">{waist}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Dialog>
    </>
  );
};
