"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { getCarsAdmin } from "@/lib/api/cars";
import { PublicCarDto } from "@/lib/types";

interface CarSelectProps {
  value: PublicCarDto | null;
  onChange: (car: PublicCarDto | null) => void;
}

export function CarSelect({ value, onChange }: CarSelectProps) {
  const [query, setQuery] = useState("");
  const [cars, setCars] = useState<PublicCarDto[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    getCarsAdmin({ limit: 50 }).then((r) => setCars(r.data));
  }, []);

  const filtered = cars.filter((c) => `${c.brand} ${c.model}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="relative">
      <Input
        value={value ? `${value.brand} ${value.model}` : query}
        onChange={(e) => {
          onChange(null);
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Search for a car..."
      />
      {open && filtered.length > 0 && (
        <ul className="absolute z-10 mt-1 max-h-56 w-full overflow-y-auto rounded-md border border-border bg-surface shadow-lg">
          {filtered.map((car) => (
            <li key={car.id}>
              <button
                type="button"
                onClick={() => {
                  onChange(car);
                  setQuery("");
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between px-3 py-2 text-start text-sm hover:bg-muted"
              >
                <span className="text-foreground">
                  {car.brand} {car.model}
                </span>
                <span className="font-mono text-xs text-muted-foreground">{car.pricePerDay} MAD</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
