import { supabase } from "@/integrations/supabase/client";
import type { BillingInterval, CheckoutTier } from "@/lib/stripe-config";

export interface StartCheckoutInput {
  tier: CheckoutTier;
  interval: BillingInterval;
  town: string;
  businessId?: string | null;
  submissionId?: string | null;
  email?: string | null;
}

/** Starts Stripe Checkout (no account needed). Server re-validates tier/interval and picks the price. */
export async function startCheckout(input: StartCheckoutInput) {
  const { data, error } = await supabase.functions.invoke("create-checkout", {
    body: {
      tier: input.tier,
      interval: input.interval,
      town: input.town,
      business_id: input.businessId || undefined,
      submission_id: input.submissionId || undefined,
      email: input.email || undefined,
    },
  });
  if (error) {
    let msg = error.message;
    try {
      const body = await (error as { context?: Response }).context?.json();
      if (body?.error) msg = typeof body.error === "string" ? body.error : "Please check your details and try again.";
    } catch { /* keep default */ }
    throw new Error(msg);
  }
  if (!data?.url) throw new Error("Couldn't start checkout. Please try again.");
  const win = window.open(data.url, "_blank");
  if (!win) window.location.href = data.url;
}
