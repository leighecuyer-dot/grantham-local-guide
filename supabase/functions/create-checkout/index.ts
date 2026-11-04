// Public checkout — no account needed. Prices come only from the server-side catalogue, never the client.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import { CHECKOUT_TIERS, TRIAL_DAYS, TRIAL_ENABLED, isFoundingOpen, isTodoPrice, resolveCheckout } from "../_shared/stripe-catalog.ts";
import { adminClient, stripeClient } from "../_shared/billing.ts";

const SITE_URL = "https://www.discover-local.uk";

const Body = z.object({
  tier: z.enum(CHECKOUT_TIERS),
  interval: z.enum(["month", "year"]).default("month"),
  business_id: z.string().uuid().optional().nullable(),
  submission_id: z.string().uuid().optional().nullable(),
  email: z.string().trim().email().max(255).optional().nullable().or(z.literal("")),
  town: z.string().regex(/^[a-z0-9-]{1,40}$/).optional().default("grantham"),
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const log = (step: string, details?: unknown) => console.log(`[CREATE-CHECKOUT] ${step}${details ? ` - ${JSON.stringify(details)}` : ""}`);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let raw: unknown;
  try { raw = await req.json(); } catch { return json({ error: "Invalid JSON body" }, 400); }
  const parsed = Body.safeParse(raw);
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
  const { tier, interval, business_id, submission_id, town } = parsed.data;
  const email = parsed.data.email || undefined;

  try {
    if (!Deno.env.get("STRIPE_SECRET_KEY")) return json({ error: "Payments are not configured yet" }, 500);
    const db = adminClient();

    let businessName: string | null = null;
    if (business_id) {
      const { data: biz } = await db.from("businesses").select("id, name").eq("id", business_id).maybeSingle();
      if (!biz) return json({ error: "Business not found" }, 400);
      businessName = biz.name;
    }

    const { data: count, error: cErr } = await db.rpc("founding_member_count");
    if (cErr) throw new Error(cErr.message);
    const foundingOpen = isFoundingOpen((count as number) ?? 0);

    const plan = resolveCheckout(tier, interval, foundingOpen);
    if (plan.priceIds.some(isTodoPrice)) return json({ error: "This option isn't available to buy yet — please register interest." }, 400);

    let customerId: string | undefined;
    if (business_id) {
      const { data: billing } = await db.from("business_billing").select("stripe_customer_id").eq("business_id", business_id).maybeSingle();
      customerId = billing?.stripe_customer_id ?? undefined;
    }

    const metadata: Record<string, string> = {
      business_id: business_id ?? "",
      submission_id: submission_id ?? "",
      business_name: businessName ?? "",
      tier,
      interval: plan.interval ?? "one_off",
      founding: String(plan.founding),
      town,
    };

    const origin = req.headers.get("origin");
    const base = origin && /^https?:\/\//.test(origin) ? origin : SITE_URL;
    const stripe = stripeClient();

    const session = await stripe.checkout.sessions.create({
      mode: plan.mode,
      customer: customerId,
      customer_email: customerId ? undefined : email,
      customer_creation: plan.mode === "payment" && !customerId ? "always" : undefined,
      line_items: plan.priceIds.map((price) => ({ price, quantity: 1 })),
      metadata,
      ...(plan.mode === "subscription"
        ? {
            subscription_data: {
              metadata,
              ...(TRIAL_ENABLED && plan.plan && tier !== "site_spotlight_bundle" ? { trial_period_days: TRIAL_DAYS } : {}),
            },
          }
        : { payment_intent_data: { metadata } }),
      allow_promotion_codes: true,
      success_url: `${base}/${town}/advertise/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/${town}/advertise?canceled=true`,
    });
    log("Session created", { id: session.id, tier, interval, founding: plan.founding });
    return json({ url: session.url });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    log("ERROR", { msg });
    return json({ error: msg }, 500);
  }
});
