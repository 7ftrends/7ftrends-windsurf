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
    const serviceRoleKey = Deno.env.get("SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("ANON_KEY")!;

    // Verify user is authenticated
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: req.headers.get("Authorization") || "" } },
    });

    const { data: userRes, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userRes?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "content-type": "application/json" },
      });
    }

    // Use service role for analytics queries
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Run analytics queries in parallel
    const [
      competitionsTotal,
      competitionsActive,
      moderationPending,
      usersTotal,
      usersActive24h,
      votes24h,
      entriesTotal,
    ] = await Promise.all([
      // Total competitions
      adminClient.from("competitions").select("id", { count: "exact", head: true }),
      
      // Active competitions
      adminClient.from("competitions").select("id", { count: "exact", head: true }).eq("status", "active"),
      
      // Pending moderation
      adminClient.from("reports").select("id", { count: "exact", head: true }).eq("status", "pending"),
      
      // Total users
      adminClient.from("profiles").select("user_id", { count: "exact", head: true }),
      
      // Active users in last 24h (from audit_logs)
      adminClient
        .from("audit_logs")
        .select("actor_id", { count: "exact", head: true })
        .gte("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()),
      
      // Votes in last 24h
      adminClient
        .from("votes")
        .select("id", { count: "exact", head: true })
        .gte("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()),
      
      // Total entries
      adminClient.from("competition_entries").select("id", { count: "exact", head: true }),
    ]);

    const analytics = {
      competitions_total: competitionsTotal.count || 0,
      competitions_active: competitionsActive.count || 0,
      moderation_pending: moderationPending.count || 0,
      users_total: usersTotal.count || 0,
      users_active_24h: usersActive24h.count || 0,
      votes_24h: votes24h.count || 0,
      entries_total: entriesTotal.count || 0,
      timestamp: new Date().toISOString(),
    };

    return new Response(
      JSON.stringify(analytics),
      { headers: { ...corsHeaders, "content-type": "application/json" } }
    );
  } catch (error: any) {
    console.error("Error in analytics-overview:", error);
    return new Response(JSON.stringify({ error: error.message || "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "content-type": "application/json" },
    });
  }
});
