// Stripe webhook — public endpoint, authenticated by Stripe signature (STRIPE_WEBHOOK_SECRET).
import Stripe from "https://esm.sh/stripe@18.5.0";
import { adminClient, applySubscription, businessIdForSubscription, stripeClient } from "../_shared/billing.ts";

const log = (step: string, details?: unknown) => console.log(`[STRIPE-WEBHOOK] ${step}${details ? ` - ${JSON.stringify(details)}` : ""}`);
const text = (body: string, status: number) => new Response(body, { status, headers: { "Content-Type": "text/plain" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return text("Method not allowed", 405);

  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  if (!secret) return text("STRIPE_WEBHOOK_SECRET not configured", 500);
  const signature = req.headers.get("stripe-signature");
  if (!signature) return text("Missing stripe-signature header", 400);

  const stripe = stripeClient();
  const payload = await req.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(payload, signature, secret, undefined, Stripe.createSubtleCryptoProvider());
  } catch (e) {
    log("Signature verification failed", { msg: e instanceof Error ? e.message : String(e) });
    return text("Invalid signature", 400);
  }

  const db = adminClient();
  log("Event", { type: event.type, id: event.id });

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const s = event.data.object as Stripe.Checkout.Session;
        const md = s.metadata ?? {};
        const email = s.customer_details?.email ?? s.customer_email ?? null;

        if (s.mode === "subscription" && s.subscription && md.business_id) {
          const sub = await stripe.subscriptions.retrieve(typeof s.subscription === "string" ? s.subscription : s.subscription.id);
          await applySubscription(db, md.business_id, sub, { email, sessionId: s.id });
        } else {
          // One-off website build, or a plan bought before choosing a listing: record it for the admin.
          await db.from("listing_submissions").insert({
            submission_type: "enquiry",
            business_id: md.business_id || null,
            business_name: (md.business_name || (s.mode === "payment" ? "Website build order" : "New subscriber — listing not yet chosen")).slice(0, 150),
            contact_name: (s.customer_details?.name || "Stripe customer").slice(0, 120),
            contact_email: (email || "unknown@stripe.invalid").slice(0, 255),
            contact_phone: s.customer_details?.phone?.slice(0, 30) ?? null,
            requested_tier: (md.tier || null)?.slice(0, 40) ?? null,
            requested_interval: s.mode === "payment" ? "one_off" : (md.interval === "year" ? "year" : "month"),
            proof: `PAID via Stripe — checkout session ${s.id}`.slice(0, 1000),
            town: md.town || "grantham",
          });
        }
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const businessId = await businessIdForSubscription(db, sub);
        if (!businessId) { log("No business for subscription", { sub: sub.id }); break; }
        await applySubscription(db, businessId, sub);
        break;
      }
      case "invoice.payment_failed": {
        const inv = event.data.object as Stripe.Invoice;
        // deno-lint-ignore no-explicit-any
        const anyInv = inv as any;
        const subId: string | undefined = anyInv.parent?.subscription_details?.subscription ?? anyInv.subscription ?? undefined;
        if (!subId) break;
        const { data } = await db.from("business_billing").select("business_id").eq("stripe_subscription_id", subId).maybeSingle();
        let businessId = data?.business_id as string | undefined;
        if (!businessId) {
          const sub = await stripe.subscriptions.retrieve(subId);
          businessId = sub.metadata?.business_id || undefined;
        }
        if (businessId) await db.from("businesses").update({ plan_status: "past_due" }).eq("id", businessId);
        break;
      }
      default:
        log("Ignored event", { type: event.type });
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    log("ERROR handling event", { type: event.type, msg });
    return text(`Webhook handler error: ${msg}`, 500); // Stripe will retry
  }

  return new Response(JSON.stringify({ received: true }), { status: 200, headers: { "Content-Type": "application/json" } });
});
