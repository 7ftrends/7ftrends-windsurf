import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

serve(async () => {
  return new Response(JSON.stringify({ error: "not_implemented" }), { status: 501, headers: { "content-type": "application/json" } });
});
