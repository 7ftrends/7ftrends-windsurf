"use client";
import RequireRole from "@/components/RequireRole";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <RequireRole allowed={["super_admin", "admin", "moderator"]}>
      {children}
    </RequireRole>
  );
}
