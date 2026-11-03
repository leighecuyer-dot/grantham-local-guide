import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

// Public image proxy for Google Places photos, so the API key never reaches the browser.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const name = new URL(req.url).searchParams.get("name") ?? "";
  if (!/^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/.test(name)) {
    return new Response("Invalid photo name", { status: 400, headers: corsHeaders });
  }
  const apiKey = Deno.env.get("GOOGLE_PLACES_API_KEY");
  if (!apiKey) return new Response("GOOGLE_PLACES_API_KEY not configured", { status: 500, headers: corsHeaders });

  const r = await fetch(`https://places.googleapis.com/v1/${name}/media?maxWidthPx=1600`, {
    headers: { "X-Goog-Api-Key": apiKey },
  });
  if (!r.ok) {
    return new Response(`Photo fetch failed [${r.status}]`, { status: r.status, headers: corsHeaders });
  }
  return new Response(r.body, {
    headers: {
      ...corsHeaders,
      "Content-Type": r.headers.get("Content-Type") ?? "image/jpeg",
      "Cache-Control": "public, max-age=86400, s-maxage=604800",
    },
  });
});
