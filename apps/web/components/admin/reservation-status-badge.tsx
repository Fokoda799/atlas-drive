import { Badge } from "@/components/ui/badge";
import { ReservationStatus } from "@/lib/types";

const STATUS_CONFIG: Record<ReservationStatus, { label: string; variant: "default" | "success" | "warning" | "destructive" | "outline" }> = {
  PENDING: { label: "Pending", variant: "warning" },
  WAITING: { label: "Waiting", variant: "warning" },
  CONFIRMED: { label: "Confirmed", variant: "success" },
  REJECTED: { label: "Rejected", variant: "destructive" },
  CANCELLED: { label: "Cancelled", variant: "outline" },
  EXPIRED: { label: "Expired", variant: "outline" },
};

export function ReservationStatusBadge({ status }: { status: ReservationStatus }) {
  const config = STATUS_CONFIG[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
