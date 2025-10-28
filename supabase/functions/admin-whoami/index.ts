import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("PROJECT_URL")!;
  const serviceRoleKey = Deno.env.get("SERVICE_ROLE_KEY")!;
  
  // Create client with user's auth token for getUser()
  const anonKey = Deno.env.get("ANON_KEY")!;
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: req.headers.get("Authorization") || "" } },
  });
  
  // Verify user is authenticated
  const { data: userRes, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userRes?.user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { 
      status: 401,
      headers: { ...corsHeaders, "content-type": "application/json" }
    });
  }
  
  const user = userRes.user;
  
  // Use service role to bypass RLS when reading role_grants
  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const { data: grants, error } = await adminClient
    .from("role_grants")
    .select("role, region_code")
    .eq("user_id", user.id);
  
  if (error) {
    console.error("Error fetching role grants:", error);
    return new Response(JSON.stringify({ error: "Error fetching roles" }), { 
      status: 500,
      headers: { ...corsHeaders, "content-type": "application/json" }
    });
  }
  
  return new Response(
    JSON.stringify({ user_id: user.id, roles: grants || [] }), 
    { headers: { ...corsHeaders, "content-type": "application/json" } }
  );
});
