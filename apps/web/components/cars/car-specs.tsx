import { Calendar, Cog, DoorOpen, Fuel, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SpecItem {
  key: string;
  label: string;
  value: string;
  icon: "transmission" | "fuel" | "seats" | "doors" | "year";
}

const ICONS = {
  transmission: Cog,
  fuel: Fuel,
  seats: Users,
  doors: DoorOpen,
  year: Calendar,
};

export function CarSpecs({ items }: { items: SpecItem[] }) {
  return (
    <dl
      className={cn(
        "car-detail-specs grid grid-cols-2",
        items.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-5",
      )}
    >
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        return (
          <div key={item.key} className="min-w-0">
            <dt className="flex items-center gap-2 text-sm text-muted-foreground">
              <Icon aria-hidden="true" className="h-[17px] w-[17px] shrink-0" />
              <span>{item.label}</span>
            </dt>
            <dd className="mt-1 text-xl font-medium text-foreground">{item.value}</dd>
          </div>
        );
      })}
    </dl>
  );
}
