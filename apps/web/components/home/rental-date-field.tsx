"use client";

import { CalendarDays, Clock3 } from "lucide-react";
import { cn } from "@/lib/utils";

interface RentalDateFieldProps {
  label: string;
  value: string;
  placeholder: string;
  onClick: () => void;
  className?: string;
  error?: boolean;
}

export function RentalDateField({
  label,
  value,
  placeholder,
  onClick,
  className,
  error,
}: RentalDateFieldProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group w-full px-5 py-4 text-start",
        "transition-colors hover:bg-muted/50",
        "focus-visible:outline-none",
        "focus-visible:ring-2 focus-visible:ring-primary",
        className
      )}
    >
      <div className="mb-1 flex items-center gap-1.5">
        <CalendarDays
          size={14}
          className="text-primary"
        />

        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
      </div>

      {value ? (
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "text-sm font-semibold text-foreground",
              error && "text-destructive"
            )}
          >
            {formatDate(value)}
          </span>

          <span className="text-muted-foreground">
            ·
          </span>

          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <Clock3 size={13} />
            {formatTime(value)}
          </span>
        </div>
      ) : (
        <span className="block truncate text-sm font-medium text-muted-foreground group-hover:text-foreground">
          {placeholder}
        </span>
      )}
    </button>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}
