"use client";

import { Select } from "@/components/ui/select";
import { ReservationStatus } from "@/lib/types";

const STATUSES: ReservationStatus[] = ["PENDING", "WAITING", "CONFIRMED", "REJECTED", "CANCELLED", "EXPIRED"];

interface ReservationStatusFilterProps {
  value: ReservationStatus | "";
  onChange: (value: ReservationStatus | "") => void;
}

export function ReservationStatusFilter({ value, onChange }: ReservationStatusFilterProps) {
  return (
    <div className="w-44">
      <label className="mb-1 block text-xs font-medium text-muted-foreground">Status</label>
      <Select value={value} onChange={(e) => onChange(e.target.value as ReservationStatus | "")}>
        <option value="">All statuses</option>
        {STATUSES.map((status) => (
          <option key={status} value={status}>
            {status.charAt(0) + status.slice(1).toLowerCase()}
          </option>
        ))}
      </Select>
    </div>
  );
}
