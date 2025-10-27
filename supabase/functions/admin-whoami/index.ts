import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  const supabaseUrl = Deno.env.get("PROJECT_URL")!;
  const anonKey = Deno.env.get("ANON_KEY")!;
  const supabase = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: req.headers.get("Authorization") || "" } },
  });
  const { data: userRes, error: userErr } = await supabase.auth.getUser();
  if (userErr || !userRes?.user) return new Response("Unauthorized", { status: 401 });
  const user = userRes.user;
  const { data: grants, error } = await supabase.from("role_grants").select("role, region_code").eq("user_id", user.id);
  if (error) return new Response("Error", { status: 500 });
  return new Response(JSON.stringify({ user_id: user.id, roles: grants || [] }), { headers: { "content-type": "application/json" } });
});
