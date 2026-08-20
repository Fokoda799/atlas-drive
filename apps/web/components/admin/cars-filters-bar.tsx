"use client";

import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { GetCarsParams } from "@/lib/types";

interface CarsFiltersBarProps {
  filters: GetCarsParams;
  onChange: (next: GetCarsParams) => void;
}

export function CarsFiltersBar({ filters, onChange }: CarsFiltersBarProps) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="w-40">
        <label className="mb-1 block text-xs font-medium text-muted-foreground">Brand</label>
        <Input
          value={filters.brand ?? ""}
          onChange={(e) => onChange({ ...filters, brand: e.target.value || undefined, page: 1 })}
          placeholder="Any brand"
        />
      </div>
      <div className="w-36">
        <label className="mb-1 block text-xs font-medium text-muted-foreground">Transmission</label>
        <Select
          value={filters.transmission ?? ""}
          onChange={(e) => onChange({ ...filters, transmission: (e.target.value || undefined) as any, page: 1 })}
        >
          <option value="">Any</option>
          <option value="AUTOMATIC">Automatic</option>
          <option value="MANUAL">Manual</option>
        </Select>
      </div>
      <div className="w-36">
        <label className="mb-1 block text-xs font-medium text-muted-foreground">Fuel type</label>
        <Select
          value={filters.fuelType ?? ""}
          onChange={(e) => onChange({ ...filters, fuelType: (e.target.value || undefined) as any, page: 1 })}
        >
          <option value="">Any</option>
          <option value="PETROL">Petrol</option>
          <option value="DIESEL">Diesel</option>
          <option value="HYBRID">Hybrid</option>
          <option value="ELECTRIC">Electric</option>
        </Select>
      </div>
    </div>
  );
}
