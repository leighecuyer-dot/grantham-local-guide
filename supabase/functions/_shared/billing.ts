import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2.57.2";

export const stripeClient = () =>
  new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", { apiVersion: "2025-08-27.basil" });

export const adminClient = (): SupabaseClient =>
  createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", {
    auth: { persistSession: false },
  });

const INACTIVE = new Set(["canceled", "unpaid", "incomplete_expired"]);

const periodEnd = (sub: Stripe.Subscription): string | null => {
  // API 2025-08-27.basil moved current_period_end onto subscription items.
  // deno-lint-ignore no-explicit-any
  const ts = (sub.items?.data?.[0] as any)?.current_period_end ?? (sub as any).current_period_end;
  return ts ? new Date(ts * 1000).toISOString() : null;
};

/** Write a subscription's state onto the business (plan, status, founding, featured/verified) + private billing row. */
export async function applySubscription(
  db: SupabaseClient,
  businessId: string,
  sub: Stripe.Subscription,
  extra: { email?: string | null; sessionId?: string } = {},
) {
  const md = sub.metadata ?? {};
  const tier = md.tier === "site_spotlight_bundle" ? "spotlight" : md.tier;
  const plan = tier === "local" || tier === "spotlight" ? tier : null;
  const active = !INACTIVE.has(sub.status);
  const effective = active && plan ? plan : "free";

  const update: Record<string, unknown> = {
    plan: effective,
    plan_interval: active ? (md.interval === "year" ? "year" : "month") : null,
    plan_status: sub.status,
    plan_current_period_end: periodEnd(sub),
    featured: effective === "spotlight",
    plan_override: false,
    // Founding rate is locked in only while subscribed.
    is_founding_member: active && md.founding === "true",
  };
  if (effective !== "free") update.verified = true;

  const { error } = await db.from("businesses").update(update).eq("id", businessId);
  if (error) throw new Error(`Business update failed: ${error.message}`);

  if (extra.email) {
    // Owner contact lives in the admin-only business_owners table; only fill it if empty.
    const { data: owner } = await db.from("business_owners").select("owner_email").eq("business_id", businessId).maybeSingle();
    if (!owner) await db.from("business_owners").insert({ business_id: businessId, owner_email: extra.email });
    else if (!owner.owner_email) await db.from("business_owners").update({ owner_email: extra.email }).eq("business_id", businessId);
  }

  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer?.id;
  const billing: Record<string, unknown> = {
    business_id: businessId,
    stripe_customer_id: customerId ?? null,
    stripe_subscription_id: sub.id,
    updated_at: new Date().toISOString(),
  };
  if (extra.email) billing.billing_email = extra.email;
  if (extra.sessionId) billing.last_checkout_session_id = extra.sessionId;
  const { error: bErr } = await db.from("business_billing").upsert(billing, { onConflict: "business_id" });
  if (bErr) throw new Error(`Billing upsert failed: ${bErr.message}`);
}

/** Find the business a subscription belongs to: metadata first, then the billing table. */
export async function businessIdForSubscription(db: SupabaseClient, sub: Stripe.Subscription): Promise<string | null> {
  if (sub.metadata?.business_id) return sub.metadata.business_id;
  const { data } = await db.from("business_billing").select("business_id").eq("stripe_subscription_id", sub.id).maybeSingle();
  return data?.business_id ?? null;
}
