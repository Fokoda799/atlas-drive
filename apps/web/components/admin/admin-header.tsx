import { AdminMobileSidebar } from "./admin-mobile-sidebar";

interface AdminHeaderProps {
  title: string;
}

export function AdminHeader({ title }: AdminHeaderProps) {
  return (
    <header className="flex h-16 items-center gap-3 border-b border-border bg-surface px-4 sm:px-6">
      <AdminMobileSidebar />
      <h1 className="text-base font-semibold text-foreground">{title}</h1>
    </header>
  );
}
