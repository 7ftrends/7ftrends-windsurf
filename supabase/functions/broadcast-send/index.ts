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

    // Verify user is authenticated and has admin role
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

    // Check if user has admin role
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: grants } = await adminClient
      .from("role_grants")
      .select("role")
      .eq("user_id", user.id);

    const roles = (grants || []).map((g: any) => g.role);
    if (!roles.some((r: string) => ["super_admin", "admin"].includes(r))) {
      return new Response(JSON.stringify({ error: "Forbidden: Requires admin role" }), {
        status: 403,
        headers: { ...corsHeaders, "content-type": "application/json" },
      });
    }

    // Parse request body
    const { title, body, regions, roles: targetRoles, link } = await req.json();

    if (!title || !body) {
      return new Response(JSON.stringify({ error: "Invalid request: title and body required" }), {
        status: 400,
        headers: { ...corsHeaders, "content-type": "application/json" },
      });
    }

    // OPTIMIZED: Insert notification first, then log in parallel if successful
    const { data: notification, error: insertError } = await adminClient
      .from("notifications")
      .insert({
        title,
        body,
        regions: regions || null,
        roles: targetRoles || null,
        link: link || null,
        created_by: user.id,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Error creating notification:", insertError);
      return new Response(JSON.stringify({ error: "Failed to create notification" }), {
        status: 500,
        headers: { ...corsHeaders, "content-type": "application/json" },
      });
    }

    // OPTIMIZED: Log to audit_logs asynchronously (fire and forget for better performance)
    // We don't await this since audit logs are not critical for the response
    adminClient.from("audit_logs").insert({
      actor_id: user.id,
      action: "broadcast_send",
      entity: "notification",
      entity_id: notification.id,
      meta: { title, regions, roles: targetRoles, timestamp: new Date().toISOString() },
    }).catch(err => console.error("Audit log error:", err));

    return new Response(
      JSON.stringify({ success: true, notification }),
      { headers: { ...corsHeaders, "content-type": "application/json" } }
    );
  } catch (error: any) {
    console.error("Error in broadcast-send:", error);
    return new Response(JSON.stringify({ error: error.message || "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "content-type": "application/json" },
    });
  }
});
