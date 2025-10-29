import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("PROJECT_URL")!;
    const serviceKey = Deno.env.get("SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);
    
    const auth = req.headers.get("authorization") || "";
    const jwt = auth.replace("Bearer ", "");
    const userRes = await supabase.auth.getUser(jwt);
    
    if (userRes.error || !userRes.data.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "content-type": "application/json" },
      });
    }
    
    const user = userRes.data.user;
    const body = await req.json();
    const { id } = body ?? {};
    
    if (!id) {
      return new Response(JSON.stringify({ error: "Bad Request: competition id required" }), {
        status: 400,
        headers: { ...corsHeaders, "content-type": "application/json" },
      });
    }
    
    const { data: grants } = await supabase.from("role_grants").select("role").eq("user_id", user.id);
    const roles = (grants || []).map((g: any) => g.role);
    
    if (!roles.includes("admin") && !roles.includes("super_admin")) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "content-type": "application/json" },
      });
    }
    
    // OPTIMIZED: Use SQL aggregation instead of fetching all votes
    const { data: voteCounts, error: qErr } = await supabase
      .rpc('get_competition_leaderboard', { comp_id: id });
    
    if (qErr) {
      // Fallback to original method if RPC doesn't exist
      const { data: leaderboard, error: fallbackErr } = await supabase
        .from("votes")
        .select("entry_id")
        .eq("competition_id", id);
      
      if (fallbackErr) {
        return new Response(JSON.stringify({ error: "Error fetching votes" }), {
          status: 500,
          headers: { ...corsHeaders, "content-type": "application/json" },
        });
      }
      
      // OPTIMIZED: Use object for O(1) lookups instead of Map
      const counts: Record<string, number> = {};
      for (const v of leaderboard || []) {
        counts[v.entry_id] = (counts[v.entry_id] || 0) + 1;
      }
      
      const ranked = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);
      
      const rows = ranked.map(([entry_id, hearts_count], i) => ({
        competition_id: id,
        entry_id,
        rank: i + 1,
        hearts_count,
      }));
      
      // OPTIMIZED: Parallel operations
      await Promise.all([
        supabase.from("competition_results").delete().eq("competition_id", id),
        rows.length ? supabase.from("competition_results").insert(rows) : Promise.resolve(),
        supabase.from("competitions").update({ status: "ended" }).eq("id", id),
        supabase.from("audit_logs").insert({
          actor_id: user.id,
          action: "competitions-close",
          entity: "competitions",
          entity_id: id,
          meta: { top: rows },
        }),
      ]);
      
      return new Response(JSON.stringify({ ok: true, top: rows }), {
        headers: { ...corsHeaders, "content-type": "application/json" },
      });
    }
    
    // Use pre-aggregated results from RPC
    const rows = (voteCounts || []).slice(0, 10).map((v: any, i: number) => ({
      competition_id: id,
      entry_id: v.entry_id,
      rank: i + 1,
      hearts_count: v.vote_count,
    }));
    
    // OPTIMIZED: Parallel operations
    await Promise.all([
      supabase.from("competition_results").delete().eq("competition_id", id),
      rows.length ? supabase.from("competition_results").insert(rows) : Promise.resolve(),
      supabase.from("competitions").update({ status: "ended" }).eq("id", id),
      supabase.from("audit_logs").insert({
        actor_id: user.id,
        action: "competitions-close",
        entity: "competitions",
        entity_id: id,
        meta: { top: rows },
      }),
    ]);
    
    return new Response(JSON.stringify({ ok: true, top: rows }), {
      headers: { ...corsHeaders, "content-type": "application/json" },
    });
  } catch (error: any) {
    console.error("Error in competitions-close:", error);
    return new Response(JSON.stringify({ error: error.message || "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "content-type": "application/json" },
    });
  }
});
