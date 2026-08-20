"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { AdminSidebar } from "./admin-sidebar";

export function AdminMobileSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="flex h-10 w-10 items-center justify-center rounded-md text-foreground hover:bg-muted lg:hidden"
      >
        <Menu aria-hidden="true" className="h-5 w-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div aria-hidden="true" className="absolute inset-0 bg-secondary/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 start-0 w-64">
            <AdminSidebar />
          </div>
        </div>
      )}
    </>
  );
}
