"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CalendarClock, Car, CalendarSearch, Settings, LogOut } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/admin-panel", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin-panel/reservations", label: "Reservations", icon: CalendarClock },
  { href: "/admin-panel/cars", label: "Cars", icon: Car },
  { href: "/admin-panel/availability", label: "Availability", icon: CalendarSearch },
  { href: "/admin-panel/settings", label: "Settings", icon: Settings, adminOnly: true },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-e border-border bg-secondary text-secondary-foreground">
      <div className="flex h-16 items-center px-5 text-lg font-bold">Atlas Drive</div>

      <nav className="flex-1 space-y-1 px-3">
        {NAV_ITEMS.filter((item) => !item.adminOnly || user?.role === "ADMIN").map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "bg-primary text-primary-foreground" : "text-secondary-foreground/80 hover:bg-white/5"
              )}
            >
              <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2 rounded-md px-3 py-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user?.name ?? user?.email}</p>
            <span
              className={cn(
                "inline-block rounded-full px-2 py-0.5 text-xs font-medium",
                user?.role === "ADMIN" ? "bg-primary/20 text-primary" : "bg-white/10 text-secondary-foreground/80"
              )}
            >
              {user?.role}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="mt-1 flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-secondary-foreground/80 hover:bg-white/5"
        >
          <LogOut aria-hidden="true" className="h-4 w-4" />
          Log out
        </button>
      </div>
    </aside>
  );
}
