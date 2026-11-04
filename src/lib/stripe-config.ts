/**
 * SINGLE SOURCE OF TRUTH for every price, tier name, feature list and Stripe price ID on the site.
 * Used by: Advertise page, home band, Add Listing, Business page upgrade, admin, and (mirrored in
 * supabase/functions/_shared/stripe-catalog.ts — kept in sync by src/lib/stripe-config.test.ts)
 * the create-checkout / stripe-webhook functions.
 *
 * OLD (retired) — featured £7.50 price_1SdH1mPmajPuonYtmz7mTMNx / prod_TaRvdpYtRpyuTO ; premium £25 price_1SdQUfPmajPuonYtomrJMwWX / prod_TabihOQjWEmFj0
 *
 * export const SUBSCRIPTION_TIERS_OLD = {
 *   free:     { name: "Free", price: 0, priceId: null, productId: null },
 *   featured: { name: "Featured", price: 7.5, priceId: "price_1SdH1mPmajPuonYtmz7mTMNx", productId: "prod_TaRvdpYtRpyuTO" },
 *   premium:  { name: "Premium", price: 25, priceId: "price_1SdQUfPmajPuonYtomrJMwWX", productId: "prod_TabihOQjWEmFj0" },
 * };
 */

export type PlanTier = "free" | "local" | "spotlight";
export type PaidPlan = Exclude<PlanTier, "free">;
export type BillingInterval = "month" | "year";
export type WebsiteBuild = "site_starter" | "site_business" | "site_premium";
/** Every tier the checkout function accepts. */
export type CheckoutTier = PaidPlan | WebsiteBuild | "site_spotlight_bundle";

// ---------------------------------------------------------------------------
// Flags & limits
// ---------------------------------------------------------------------------

/** Founding Member rate: first 25 businesses OR until the deadline, whichever comes first. Locked in while subscribed. */
export const FOUNDING_LIMIT = 25;
/** End of 31 Jan 2027 in Europe/London (GMT in January, so UTC = London time). */
export const FOUNDING_DEADLINE = "2027-01-31T23:59:59Z";

/** Free trial for Local/Spotlight. Switches on after launch — when true, checkout adds subscription_data.trial_period_days. */
export const TRIAL_ENABLED = false;
export const TRIAL_DAYS = 14;

/** While false, every analytics / monthly report / views-clicks claim is hidden from the site. */
export const ANALYTICS_ENABLED = false;

/** TODO (Leigh): Stripe no-code customer portal login link (Stripe → Settings → Billing → Customer portal). Shown on success page + FAQ when set. */
export const STRIPE_CUSTOMER_PORTAL_LOGIN_URL = "";

// ---------------------------------------------------------------------------
// Stripe price IDs — every "TODO_" ID shows "Register interest" instead of checkout.
// ---------------------------------------------------------------------------

export const PRICE_IDS = {
  local: {
    month: "TODO_price_local_monthly", // TODO: create in Stripe — £9/month
    year: "TODO_price_local_yearly", // TODO: create in Stripe — £90/year
  },
  local_founding: {
    month: "TODO_price_local_founding_monthly", // TODO: create in Stripe — £5/month
    year: "TODO_price_local_founding_yearly", // TODO: create in Stripe — £50/year
  },
  spotlight: {
    month: "TODO_price_spotlight_monthly", // TODO: create in Stripe — £24/month
    year: "TODO_price_spotlight_yearly", // TODO: create in Stripe — £240/year
  },
  spotlight_founding: {
    month: "TODO_price_spotlight_founding_monthly", // TODO: create in Stripe — £15/month
    year: "TODO_price_spotlight_founding_yearly", // TODO: create in Stripe — £150/year
  },
  site_starter: "TODO_price_site_starter", // TODO: create in Stripe — £299 one-off
  site_business: "TODO_price_site_business", // TODO: create in Stripe — £599 one-off
  site_premium: "TODO_price_site_premium", // TODO: create in Stripe — £999 one-off
  bundle_setup: "TODO_price_bundle_setup", // TODO: create in Stripe — £99 one-off setup
  bundle_monthly: "TODO_price_bundle_monthly", // TODO: create in Stripe — £29/month
} as const;

export const isTodoPrice = (id: string | null | undefined) => !id || id.startsWith("TODO_");

// ---------------------------------------------------------------------------
// Plans (listing tiers)
// ---------------------------------------------------------------------------

export interface PlanFeature {
  label: string;
  /** Only shown when ANALYTICS_ENABLED is true. */
  analytics?: boolean;
}

export interface PlanConfig {
  key: PlanTier;
  name: string;
  tagline: string;
  price: { month: number; year: number };
  foundingPrice?: { month: number; year: number };
  features: PlanFeature[];
}

export const PLANS: Record<PlanTier, PlanConfig> = {
  free: {
    key: "free",
    name: "Free",
    tagline: "Get found by locals",
    price: { month: 0, year: 0 },
    features: [
      { label: "Claimable listing" },
      { label: "Contact details" },
      { label: "Map" },
      { label: "Logo or 1 photo" },
      { label: "Google rating" },
    ],
  },
  local: {
    key: "local",
    name: "Local",
    tagline: "Stand out and win more enquiries",
    price: { month: 9, year: 90 },
    foundingPrice: { month: 5, year: 50 },
    features: [
      { label: "Verified badge" },
      { label: "Logo + up to 10 photos" },
      { label: "Opening hours" },
      { label: "Google reviews" },
      { label: "Website & social links" },
      { label: "Offers" },
      { label: "Enquiry button" },
      { label: "Shown above free listings" },
      { label: "Monthly views & clicks email", analytics: true },
    ],
  },
  spotlight: {
    key: "spotlight",
    name: "Spotlight",
    tagline: "Be the first name people see",
    price: { month: 24, year: 240 },
    foundingPrice: { month: 15, year: 150 },
    features: [
      { label: "Everything in Local" },
      { label: "Homepage rotation" },
      { label: "Top-3 placement in your category (max 3 Spotlight businesses per category)" },
      { label: "1 Facebook post per month" },
      { label: "Quarterly 'Meet the business' feature" },
      { label: "Events & offers promoted" },
    ],
  },
};

export const NO_MINIMUM_TERM = "No minimum term — cancel any time";

/** Max Spotlight businesses shown at the top of one category. */
export const SPOTLIGHT_PER_CATEGORY = 3;

export const visibleFeatures = (plan: PlanTier): PlanFeature[] =>
  PLANS[plan].features.filter((f) => !f.analytics || ANALYTICS_ENABLED);

export const planPriceId = (plan: PaidPlan, interval: BillingInterval, founding: boolean): string =>
  PRICE_IDS[founding ? (`${plan}_founding` as const) : plan][interval];

// ---------------------------------------------------------------------------
// Website builds (one-off) + bundle
// ---------------------------------------------------------------------------

export interface WebsitePackage {
  key: WebsiteBuild;
  name: string;
  tagline: string;
  price: number;
  features: string[];
}

export const WEBSITE_PACKAGES: WebsitePackage[] = [
  {
    key: "site_starter",
    name: "Starter",
    tagline: "Perfect for getting online",
    price: 299,
    features: ["Single page website", "Mobile responsive design", "Contact form included", "Basic SEO setup", "1 year hosting included"],
  },
  {
    key: "site_business",
    name: "Business",
    tagline: "Full business website",
    price: 599,
    features: ["Up to 5 pages", "Custom brand design", "Google Maps integration", "Social media links", "Advanced SEO setup", "1 year hosting + domain"],
  },
  {
    key: "site_premium",
    name: "Premium",
    tagline: "Sell products online",
    price: 999,
    features: ["Full online store", "Product management", "Secure payment gateway", "Inventory tracking", "Order management", "1 year hosting + domain"],
  },
];

export const SITE_SPOTLIGHT_BUNDLE = {
  key: "site_spotlight_bundle" as const,
  name: "Site + Spotlight",
  tagline: "A website and top placement, one simple monthly price",
  setupFee: 99,
  monthly: 29,
  minimumTermMonths: 12,
  minimumTermLabel: "12-month minimum term",
  features: ["Business website (Starter build)", "Hosting included", "Spotlight listing included", "Everything in Spotlight"],
};

/** Price IDs a checkout tier needs; a tier is purchasable only when none are TODO. */
export const checkoutPriceIds = (tier: CheckoutTier, interval: BillingInterval, founding: boolean): string[] => {
  if (tier === "local" || tier === "spotlight") return [planPriceId(tier, interval, founding)];
  if (tier === "site_spotlight_bundle") return [PRICE_IDS.bundle_setup, PRICE_IDS.bundle_monthly];
  return [PRICE_IDS[tier]];
};

export const isPurchasable = (tier: CheckoutTier, interval: BillingInterval = "month", founding = false) =>
  checkoutPriceIds(tier, interval, founding).every((id) => !isTodoPrice(id));

// ---------------------------------------------------------------------------
// Founding eligibility
// ---------------------------------------------------------------------------

export const foundingPlacesLeft = (foundingCount: number) => Math.max(0, FOUNDING_LIMIT - foundingCount);

export const isFoundingOpen = (foundingCount: number, now: Date = new Date()) =>
  foundingCount < FOUNDING_LIMIT && now.getTime() <= new Date(FOUNDING_DEADLINE).getTime();

export const formatGBP = (n: number) => (Number.isInteger(n) ? `£${n}` : `£${n.toFixed(2)}`);
