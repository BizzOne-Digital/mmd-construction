import { Suspense } from "react";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { ShellFallback } from "@/components/admin/ShellFallback";

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <DashboardShell portal="admin">{children}</DashboardShell>
    </Suspense>
  );
}
