import { cn } from "@/lib/utils";

type AlertVariant = "success" | "error" | "warning" | "info";

interface AlertProps {
  variant?: AlertVariant;
  title: string;
  message?: string;
  onClose?: () => void;
  className?: string;
}

const variantStyles: Record<AlertVariant, string> = {
  success:
    "border-emerald-200 bg-emerald-50 text-emerald-900",
  error:
    "border-red-200 bg-red-50 text-red-900",
  warning:
    "border-amber-200 bg-amber-50 text-amber-900",
  info:
    "border-blue-200 bg-blue-50 text-blue-900",
};

const icons: Record<AlertVariant, string> = {
  success: "✓",
  error: "!",
  warning: "!",
  info: "i",
};

export function Alert({
  variant = "info",
  title,
  message,
  onClose,
  className,
}: AlertProps) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-xl border p-4 shadow-sm",
        variantStyles[variant],
        className
      )}
    >
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold">
        {icons[variant]}
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{title}</p>

        {message && (
          <p className="mt-1 text-sm opacity-80">
            {message}
          </p>
        )}
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="shrink-0 rounded-md p-1 text-current opacity-60 transition-opacity hover:opacity-100"
        >
          ×
        </button>
      )}
    </div>
  );
}
