import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  const supabaseUrl = Deno.env.get("PROJECT_URL")!;
  const serviceKey = Deno.env.get("SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, serviceKey);
  const auth = req.headers.get("authorization") || "";
  const jwt = auth.replace("Bearer ", "");
  const userRes = await supabase.auth.getUser(jwt);
  if (userRes.error || !userRes.data.user) return new Response("Unauthorized", { status: 401 });
  const user = userRes.data.user;
  const body = await req.json();
  const { id, status, reason } = body ?? {};
  if (!id || !status) return new Response("Bad Request", { status: 400 });
  const { data: grants } = await supabase.from("role_grants").select("role").eq("user_id", user.id);
  const roles = (grants || []).map((g: any) => g.role);
  if (!roles.includes("admin") && !roles.includes("super_admin")) return new Response("Forbidden", { status: 403 });
  const { error: upErr } = await supabase.from("competitions").update({ status }).eq("id", id);
  if (upErr) return new Response("Error", { status: 500 });
  await supabase.from("audit_logs").insert({ actor_id: user.id, action: "competitions-status", entity: "competitions", entity_id: id, meta: { status, reason } });
  return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } });
});
