import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  tone?: "default" | "warning" | "success";
  unavailable?: boolean; // true when the value couldn't actually be computed
}

export function StatCard({ label, value, icon: Icon, tone = "default", unavailable = false }: StatCardProps) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        <Icon
          aria-hidden="true"
          className={cn(
            "h-4 w-4",
            tone === "warning" && "text-warning",
            tone === "success" && "text-success",
            tone === "default" && "text-muted-foreground"
          )}
        />
      </div>
      {unavailable ? (
        <p className="mt-2 text-sm text-muted-foreground">Not available yet</p>
      ) : (
        <p className="mt-2 text-2xl font-bold text-foreground">{value}</p>
      )}
    </div>
  );
}
