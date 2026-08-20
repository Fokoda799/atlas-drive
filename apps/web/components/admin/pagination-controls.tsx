import { ChevronLeft, ChevronRight } from "lucide-react";
import { PaginatedMeta } from "@/lib/types";

export function PaginationControls({ meta, onChange }: { meta: PaginatedMeta; onChange: (page: number) => void }) {
  if (meta.totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between border-t border-border pt-4">
      <p className="text-sm text-muted-foreground">
        Page {meta.page} of {meta.totalPages} · {meta.total} total
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={meta.page <= 1}
          onClick={() => onChange(meta.page - 1)}
          className="flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />
          Previous
        </button>
        <button
          type="button"
          disabled={meta.page >= meta.totalPages}
          onClick={() => onChange(meta.page + 1)}
          className="flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
        >
          Next
          <ChevronRight aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
}
