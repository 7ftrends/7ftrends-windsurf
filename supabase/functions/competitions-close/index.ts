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
  const { id } = body ?? {};
  if (!id) return new Response("Bad Request", { status: 400 });
  const { data: grants } = await supabase.from("role_grants").select("role").eq("user_id", user.id);
  const roles = (grants || []).map((g: any) => g.role);
  if (!roles.includes("admin") && !roles.includes("super_admin")) return new Response("Forbidden", { status: 403 });
  const { data: leaderboard, error: qErr } = await supabase
    .from("votes")
    .select("entry_id, competition_id")
    .eq("competition_id", id);
  if (qErr) return new Response("Error", { status: 500 });
  const counts = new Map<string, number>();
  for (const v of leaderboard || []) counts.set(v.entry_id, (counts.get(v.entry_id) || 0) + 1);
  const ranked = Array.from(counts.entries()).sort((a,b)=>b[1]-a[1]).slice(0, 10);
  const rows = ranked.map(([entry_id, hearts_count], i) => ({ competition_id: id, entry_id, rank: i+1, hearts_count }));
  await supabase.from("competition_results").delete().eq("competition_id", id);
  if (rows.length) await supabase.from("competition_results").insert(rows);
  await supabase.from("competitions").update({ status: "ended" }).eq("id", id);
  await supabase.from("audit_logs").insert({ actor_id: user.id, action: "competitions-close", entity: "competitions", entity_id: id, meta: { top: rows } });
  return new Response(JSON.stringify({ ok: true, top: rows }), { headers: { "content-type": "application/json" } });
});
