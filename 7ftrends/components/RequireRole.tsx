"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

type Props = { children: React.ReactNode; allowed: ("super_admin"|"admin"|"moderator")[] };

export default function RequireRole({ children, allowed }: Props) {
  const router = useRouter();
  const [ok, setOk] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) { router.replace("/login"); return; }
      const { data, error } = await supabase.functions.invoke("admin-whoami");
      if (error || !data) { router.replace("/login"); return; }
      const roles: string[] = (data.roles || []).map((r: any) => r.role);
      const allowedAny = roles.some(r => allowed.includes(r as any));
      if (!allowedAny) { router.replace("/login"); return; }
      if (!cancelled) setOk(true);
    })();
    return () => { cancelled = true; };
  }, [router, allowed]);

  if (!ok) return null;
  return <>{children}</>;
}
