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

    // Verify user is authenticated and has moderator role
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

    const user = userRes.user;

    // Check if user has moderator/admin role
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: grants } = await adminClient
      .from("role_grants")
      .select("role")
      .eq("user_id", user.id);

    const roles = (grants || []).map((g: any) => g.role);
    if (!roles.some((r: string) => ["super_admin", "admin", "moderator"].includes(r))) {
      return new Response(JSON.stringify({ error: "Forbidden: Requires moderator role" }), {
        status: 403,
        headers: { ...corsHeaders, "content-type": "application/json" },
      });
    }

    // Parse request body
    const { id, action } = await req.json();

    if (!id || !action || !["approve", "reject"].includes(action)) {
      return new Response(JSON.stringify({ error: "Invalid request: id and action (approve/reject) required" }), {
        status: 400,
        headers: { ...corsHeaders, "content-type": "application/json" },
      });
    }

    // OPTIMIZED: Parallel database operations
    const [updateResult, _moderationLog, _auditLog] = await Promise.all([
      adminClient
        .from("reports")
        .update({ status: action === "approve" ? "approved" : "rejected" })
        .eq("id", id),
      
      adminClient.from("moderation_actions").insert({
        target_type: "post", // Could be dynamic based on report
        target_id: id,
        action: action === "approve" ? "approve" : "remove",
        moderator_id: user.id,
        reason: `Moderation action: ${action}`,
      }),
      
      adminClient.from("audit_logs").insert({
        actor_id: user.id,
        action: `moderation_${action}`,
        entity: "report",
        entity_id: id,
        meta: { action, timestamp: new Date().toISOString() },
      }),
    ]);

    if (updateResult.error) {
      console.error("Error updating report:", updateResult.error);
      return new Response(JSON.stringify({ error: "Failed to update report" }), {
        status: 500,
        headers: { ...corsHeaders, "content-type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({ success: true, id, action }),
      { headers: { ...corsHeaders, "content-type": "application/json" } }
    );
  } catch (error: any) {
    console.error("Error in moderation-act:", error);
    return new Response(JSON.stringify({ error: error.message || "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "content-type": "application/json" },
    });
  }
});
