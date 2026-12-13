import { Badge } from "@/components/ui/Badge";
import { statusTone } from "./status";
import type { OrderStatus } from "./types";

export const StatusBadge = ({ status, className }: { status: OrderStatus; className?: string }) => (
  <Badge tone={statusTone(status)} className={className}>
    {status}
  </Badge>
);
