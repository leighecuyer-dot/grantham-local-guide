// Server-side mirror of src/lib/stripe-config.ts (edge functions can't import src/).
// Keep identical — src/lib/stripe-config.test.ts fails if they drift.

export const FOUNDING_LIMIT = 25;
export const FOUNDING_DEADLINE = "2027-01-31T23:59:59Z";
export const TRIAL_ENABLED = false;
export const TRIAL_DAYS = 14;

export const PRICE_IDS = {
  local: { month: "TODO_price_local_monthly", year: "TODO_price_local_yearly" },
  local_founding: { month: "TODO_price_local_founding_monthly", year: "TODO_price_local_founding_yearly" },
  spotlight: { month: "TODO_price_spotlight_monthly", year: "TODO_price_spotlight_yearly" },
  spotlight_founding: { month: "TODO_price_spotlight_founding_monthly", year: "TODO_price_spotlight_founding_yearly" },
  site_starter: "TODO_price_site_starter",
  site_business: "TODO_price_site_business",
  site_premium: "TODO_price_site_premium",
  bundle_setup: "TODO_price_bundle_setup",
  bundle_monthly: "TODO_price_bundle_monthly",
} as const;

export const CHECKOUT_TIERS = ["local", "spotlight", "site_starter", "site_business", "site_premium", "site_spotlight_bundle"] as const;
export type CheckoutTier = (typeof CHECKOUT_TIERS)[number];
export type BillingInterval = "month" | "year";

export const isTodoPrice = (id: string) => !id || id.startsWith("TODO_");

export interface ResolvedCheckout {
  mode: "subscription" | "payment";
  priceIds: string[];
  /** Plan the business gets once paid (null for one-off website builds). */
  plan: "local" | "spotlight" | null;
  interval: BillingInterval | null;
  founding: boolean;
}

export function resolveCheckout(tier: CheckoutTier, interval: BillingInterval, foundingOpen: boolean): ResolvedCheckout {
  if (tier === "local" || tier === "spotlight") {
    const key = foundingOpen ? (`${tier}_founding` as const) : tier;
    return { mode: "subscription", priceIds: [PRICE_IDS[key][interval]], plan: tier, interval, founding: foundingOpen };
  }
  if (tier === "site_spotlight_bundle") {
    return { mode: "subscription", priceIds: [PRICE_IDS.bundle_setup, PRICE_IDS.bundle_monthly], plan: "spotlight", interval: "month", founding: false };
  }
  return { mode: "payment", priceIds: [PRICE_IDS[tier]], plan: null, interval: null, founding: false };
}

export const isFoundingOpen = (count: number, now = new Date()) =>
  count < FOUNDING_LIMIT && now.getTime() <= new Date(FOUNDING_DEADLINE).getTime();
