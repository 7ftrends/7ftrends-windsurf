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
      console.log("[RequireRole] Starting auth check...");
      
      const { data: sess } = await supabase.auth.getSession();
      console.log("[RequireRole] Session:", sess.session ? "EXISTS" : "NONE");
      
      if (!sess.session) { 
        console.log("[RequireRole] No session, redirecting to /login");
        router.replace("/login"); 
        return; 
      }

      console.log("[RequireRole] Calling admin-whoami...");
      const { data, error } = await supabase.functions.invoke("admin-whoami");
      
      console.log("[RequireRole] admin-whoami response:", { data, error });
      
      if (error || !data) { 
        console.error("[RequireRole] admin-whoami failed:", error);
        console.log("[RequireRole] Redirecting to /login due to admin-whoami failure");
        router.replace("/login"); 
        return; 
      }
      
      const roles: string[] = (data.roles || []).map((r: any) => r.role);
      console.log("[RequireRole] User roles:", roles);
      console.log("[RequireRole] Allowed roles:", allowed);
      
      const allowedAny = roles.some(r => allowed.includes(r as any));
      console.log("[RequireRole] Has permission:", allowedAny);
      
      if (!allowedAny) { 
        console.log("[RequireRole] User lacks required role, redirecting to /login");
        router.replace("/login"); 
        return; 
      }
      
      if (!cancelled) {
        console.log("[RequireRole] Auth check passed, rendering children");
        setOk(true);
      }
    })();
    return () => { cancelled = true; };
  }, [router, allowed]);

  if (!ok) return null;
  return <>{children}</>;
}
