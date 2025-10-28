import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Cloudflare R2 configuration
const R2_ENDPOINT = Deno.env.get("R2_ENDPOINT") || "https://your-account-id.r2.cloudflarestorage.com";
const R2_ACCESS_KEY_ID = Deno.env.get("R2_ACCESS_KEY_ID")!;
const R2_SECRET_ACCESS_KEY = Deno.env.get("R2_SECRET_ACCESS_KEY")!;
const R2_BUCKET = "7ftrends-media";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("PROJECT_URL")!;
    const anonKey = Deno.env.get("ANON_KEY")!;

    // Verify authentication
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
    const { filename, contentType, size } = await req.json();

    // Validate file
    if (!filename || !contentType) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { ...corsHeaders, "content-type": "application/json" },
      });
    }

    // Check file size (10MB limit)
    if (size > 10 * 1024 * 1024) {
      return new Response(JSON.stringify({ error: "File too large (max 10MB)" }), {
        status: 400,
        headers: { ...corsHeaders, "content-type": "application/json" },
      });
    }

    // Validate content type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "video/mp4"];
    if (!allowedTypes.includes(contentType)) {
      return new Response(JSON.stringify({ error: "Invalid file type" }), {
        status: 400,
        headers: { ...corsHeaders, "content-type": "application/json" },
      });
    }

    // Generate secure filename
    const timestamp = Date.now();
    const randomStr = crypto.randomUUID();
    const ext = filename.split(".").pop();
    const key = `${user.id}/${timestamp}-${randomStr}.${ext}`;

    // Generate presigned URL for R2
    const uploadUrl = await generateR2PresignedUrl(key, contentType);

    // Log upload attempt
    await userClient.from("upload_logs").insert({
      user_id: user.id,
      file_key: key,
      content_type: contentType,
      size: size,
    });

    return new Response(
      JSON.stringify({
        uploadUrl,
        key,
        cdnUrl: `https://cdn.7ftrends.com/${key}`,
      }),
      { headers: { ...corsHeaders, "content-type": "application/json" } }
    );
  } catch (error: any) {
    console.error("Error in r2-upload:", error);
    return new Response(JSON.stringify({ error: error.message || "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "content-type": "application/json" },
    });
  }
});

async function generateR2PresignedUrl(key: string, contentType: string): Promise<string> {
  // Using AWS SDK v3 compatible approach
  const url = `${R2_ENDPOINT}/${R2_BUCKET}/${key}`;
  
  const date = new Date().toISOString().split("T")[0].replace(/-/g, "");
  const credential = `${R2_ACCESS_KEY_ID}/${date}/auto/s3/aws4_request`;
  
  // For now, return a simple presigned URL
  // In production, implement full AWS Signature V4
  return `${url}?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=${encodeURIComponent(credential)}&X-Amz-Date=${date}&X-Amz-Expires=300&X-Amz-SignedHeaders=host`;
}
