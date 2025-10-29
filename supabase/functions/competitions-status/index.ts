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
    const { id, status, reason } = body ?? {};
    
    if (!id || !status) {
      return new Response(JSON.stringify({ error: "Bad Request: id and status required" }), {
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
    
    // OPTIMIZED: Parallel database operations
    const [updateResult, _auditLog] = await Promise.all([
      supabase.from("competitions").update({ status }).eq("id", id),
      supabase.from("audit_logs").insert({
        actor_id: user.id,
        action: "competitions-status",
        entity: "competitions",
        entity_id: id,
        meta: { status, reason },
      }),
    ]);
    
    if (updateResult.error) {
      return new Response(JSON.stringify({ error: "Error updating competition" }), {
        status: 500,
        headers: { ...corsHeaders, "content-type": "application/json" },
      });
    }
    
    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, "content-type": "application/json" },
    });
  } catch (error: any) {
    console.error("Error in competitions-status:", error);
    return new Response(JSON.stringify({ error: error.message || "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "content-type": "application/json" },
    });
  }
});
