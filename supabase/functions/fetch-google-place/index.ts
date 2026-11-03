import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const UUID = /^[0-9a-f-]{36}$/i;
const PLACE_FIELDS = [
  "id", "displayName", "formattedAddress", "location", "nationalPhoneNumber", "websiteUri",
  "rating", "userRatingCount", "regularOpeningHours", "googleMapsUri", "reviews", "photos",
];
const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const pad = (n: number) => String(n ?? 0).padStart(2, "0");

// deno-lint-ignore no-explicit-any
const toOpeningHours = (roh: any) => {
  if (!roh?.periods?.length) return null;
  const out: Record<string, string[]> = {};
  for (const p of roh.periods) {
    if (!p.open) continue;
    const day = DAYS[p.open.day];
    if (!p.close) { (out[day] ??= []).push("24 hours"); continue; }
    (out[day] ??= []).push(`${pad(p.open.hour)}:${pad(p.open.minute)} - ${pad(p.close.hour)}:${pad(p.close.minute)}`);
  }
  const result: Record<string, string> = {};
  for (const d of DAYS) result[d] = out[d]?.join(", ") ?? "Closed";
  return result;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);

    const url = Deno.env.get("SUPABASE_URL")!;
    const userClient = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: claims, error: claimsErr } = await userClient.auth.getClaims(authHeader.replace("Bearer ", ""));
    if (claimsErr || !claims?.claims?.sub) return json({ error: "Unauthorized" }, 401);
    const { data: isAdmin } = await userClient.rpc("has_role", { _user_id: claims.claims.sub, _role: "admin" });
    if (!isAdmin) return json({ error: "Admin access required" }, 403);

    const body = await req.json().catch(() => ({}));
    const businessId = body?.business_id;
    const placeIdInput = typeof body?.place_id === "string" ? body.place_id.trim() : "";
    if (typeof businessId !== "string" || !UUID.test(businessId)) return json({ error: "business_id (uuid) is required" }, 400);
    if (placeIdInput && !/^[A-Za-z0-9_-]{10,300}$/.test(placeIdInput)) return json({ error: "Invalid place_id" }, 400);

    const apiKey = Deno.env.get("GOOGLE_PLACES_API_KEY");
    if (!apiKey) return json({ error: "GOOGLE_PLACES_API_KEY not configured" }, 500);

    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: biz, error: bizErr } = await admin.from("businesses").select("*").eq("id", businessId).maybeSingle();
    if (bizErr) throw bizErr;
    if (!biz) return json({ error: "Business not found" }, 404);

    let placeId = placeIdInput || biz.google_place_id || "";
    if (!placeId) {
      const q = [biz.name, biz.address, biz.town, "UK"].filter(Boolean).join(", ");
      const r = await fetch("https://places.googleapis.com/v1/places:searchText", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Goog-Api-Key": apiKey, "X-Goog-FieldMask": "places.id,places.displayName" },
        body: JSON.stringify({ textQuery: q, regionCode: "GB", maxResultCount: 1 }),
      });
      if (!r.ok) return json({ error: "Google search failed", status: r.status, details: await r.text() }, 502);
      const s = await r.json();
      placeId = s.places?.[0]?.id ?? "";
      if (!placeId) return json({ error: `No Google match found for "${q}"` }, 404);
    }

    const d = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, {
      headers: { "X-Goog-Api-Key": apiKey, "X-Goog-FieldMask": PLACE_FIELDS.join(",") },
    });
    if (!d.ok) return json({ error: "Google place details failed", status: d.status, details: await d.text() }, 502);
    const p = await d.json();

    // deno-lint-ignore no-explicit-any
    const reviews = (p.reviews ?? []).slice(0, 5).map((r: any) => ({
      author: r.authorAttribution?.displayName ?? "Google user",
      rating: r.rating ?? null,
      text: r.text?.text ?? r.originalText?.text ?? "",
      relative_time: r.relativePublishTimeDescription ?? null,
      author_url: r.authorAttribution?.uri ?? null,
    }));
    const photoName: string | undefined = p.photos?.[0]?.name;
    const photoUrl = photoName
      ? `${url}/functions/v1/place-photo?name=${encodeURIComponent(photoName)}`
      : null;

    const update: Record<string, unknown> = {
      google_place_id: p.id ?? placeId,
      google_maps_url: p.googleMapsUri ?? null,
      google_rating: p.rating ?? null,
      review_count: p.userRatingCount ?? null,
      google_reviews: reviews.length ? reviews : null,
      google_photo_url: photoUrl,
      latitude: p.location?.latitude ?? null,
      longitude: p.location?.longitude ?? null,
      google_last_synced_at: new Date().toISOString(),
    };
    // Only fill contact fields when empty, so manual edits are kept.
    if (!biz.phone && p.nationalPhoneNumber) update.phone = p.nationalPhoneNumber;
    if (!biz.website && p.websiteUri) update.website = p.websiteUri;
    const hours = toOpeningHours(p.regularOpeningHours);
    if (hours) update.opening_hours = hours;

    const { error: upErr } = await admin.from("businesses").update(update).eq("id", businessId);
    if (upErr) throw upErr;

    return json({ success: true, place_id: update.google_place_id, name: p.displayName?.text, rating: p.rating ?? null, reviews: reviews.length });
  } catch (e) {
    console.error("fetch-google-place error", e);
    return json({ error: e instanceof Error ? e.message : String(e) }, 500);
  }
});
