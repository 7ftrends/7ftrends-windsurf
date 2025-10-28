"use client";
import RequireRole from "@/components/RequireRole";
import AdminLayout from "@/components/AdminLayout";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <RequireRole allowed={["super_admin", "admin", "moderator"]}>
      <AdminLayout>{children}</AdminLayout>
    </RequireRole>
  );
}
