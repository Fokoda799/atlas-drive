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
    <dl className="flex flex-wrap gap-4 lg:flex-nowrap">
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        return (
          <div
            key={item.key}
            className="min-w-0 flex-1 basis-[calc(50%-0.5rem)] rounded-xl border border-border bg-surface p-4 sm:basis-[calc(33.333%-0.667rem)] lg:basis-0"
          >
            <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </dt>
            <dd className="mt-1.5 truncate text-sm font-semibold text-foreground">{item.value}</dd>
          </div>
        );
      })}
    </dl>
  );
}