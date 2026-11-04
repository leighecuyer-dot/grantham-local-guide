// Success-page helper (no account needed): read a checkout session summary, and link a paid
// subscription to a listing when it was bought without one. The session ID acts as the bearer.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import { adminClient, applySubscription, stripeClient } from "../_shared/billing.ts";

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("get"), session_id: z.string().regex(/^cs_[A-Za-z0-9_]{10,200}$/) }),
  z.object({ action: z.literal("link"), session_id: z.string().regex(/^cs_[A-Za-z0-9_]{10,200}$/), business_id: z.string().uuid() }),
]);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  let raw: unknown;
  try { raw = await req.json(); } catch { return json({ error: "Invalid JSON body" }, 400); }
  const parsed = Body.safeParse(raw);
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);

  try {
    const stripe = stripeClient();
    const db = adminClient();
    const session = await stripe.checkout.sessions.retrieve(parsed.data.session_id);
    const md = session.metadata ?? {};
    const paid = session.status === "complete" && (session.payment_status === "paid" || session.payment_status === "no_payment_required");

    if (parsed.data.action === "get") {
      let business: { name: string; slug: string } | null = null;
      if (md.business_id) {
        const { data } = await db.from("businesses").select("name, slug").eq("id", md.business_id).maybeSingle();
        business = data ?? null;
      }
      return json({
        paid,
        mode: session.mode,
        tier: md.tier ?? null,
        interval: md.interval ?? null,
        founding: md.founding === "true",
        business,
        needs_listing: session.mode === "subscription" && !md.business_id,
      });
    }

    // link
    if (!paid || session.mode !== "subscription" || !session.subscription) return json({ error: "This payment can't be linked to a listing." }, 400);
    if (md.business_id) return json({ error: "This payment is already linked to a listing." }, 409);
    const { data: biz } = await db.from("businesses").select("id, name, slug").eq("id", parsed.data.business_id).maybeSingle();
    if (!biz) return json({ error: "Listing not found" }, 404);

    const subId = typeof session.subscription === "string" ? session.subscription : session.subscription.id;
    const newMd = { ...md, business_id: biz.id, business_name: biz.name };
    await stripe.checkout.sessions.update(session.id, { metadata: newMd });
    const sub = await stripe.subscriptions.update(subId, { metadata: newMd });
    const email = session.customer_details?.email ?? null;
    await applySubscription(db, biz.id, sub, { email, sessionId: session.id });

    // Flag for admin review so ownership can be confirmed.
    await db.from("listing_submissions").insert({
      submission_type: "claim",
      business_id: biz.id,
      business_name: biz.name,
      contact_name: (session.customer_details?.name || "Stripe customer").slice(0, 120),
      contact_email: (email || "unknown@stripe.invalid").slice(0, 255),
      contact_role: "Paying subscriber",
      proof: `Linked paid subscription after checkout (session ${session.id})`,
      requested_tier: md.tier?.slice(0, 40) ?? null,
      requested_interval: md.interval === "year" ? "year" : "month",
      town: md.town || "grantham",
    });

    return json({ ok: true, business: { name: biz.name, slug: biz.slug } });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : String(e) }, 500);
  }
});
