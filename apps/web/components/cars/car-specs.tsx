import { Gauge, Fuel, Users, Snowflake, Calendar, Route } from "lucide-react";

export interface SpecItem {
  key: string;
  label: string;
  value: string;
  icon: "transmission" | "fuel" | "seats" | "ac" | "year" | "mileage";
}

const ICONS = { transmission: Gauge, fuel: Fuel, seats: Users, ac: Snowflake, year: Calendar, mileage: Route };

export function CarSpecs({ items }: { items: SpecItem[] }) {
  return (
    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        return (
          <div key={item.key} className="rounded-xl border border-border bg-surface p-4">
            <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Icon aria-hidden="true" className="h-4 w-4" />
              {item.label}
            </dt>
            <dd className="mt-1.5 text-sm font-semibold text-foreground">{item.value}</dd>
          </div>
        );
      })}
    </dl>
  );
}
