import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Container({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("mx-auto min-w-3/5 max-w-7xl px-1 sm:px-6 lg:px-8", className)} {...props} />
  );
}
