import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, Minus, Loader2, ShieldCheck, MapPin, Store, CalendarX, Globe, Sparkles } from "lucide-react";
import Layout from "@/components/Layout";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import RegisterInterestDialog from "@/components/RegisterInterestDialog";
import { useTown } from "@/contexts/TownContext";
import { useBusinessCount, useFoundingCount } from "@/hooks/useBusinesses";
import { startCheckout } from "@/lib/checkout";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  PLANS, WEBSITE_PACKAGES, SITE_SPOTLIGHT_BUNDLE, NO_MINIMUM_TERM, FOUNDING_LIMIT, FOUNDING_DEADLINE,
  SPOTLIGHT_PER_CATEGORY, STRIPE_CUSTOMER_PORTAL_LOGIN_URL, TRIAL_ENABLED, TRIAL_DAYS,
  visibleFeatures, isPurchasable, isFoundingOpen, foundingPlacesLeft, formatGBP,
  type BillingInterval, type CheckoutTier, type PaidPlan, type PlanTier,
} from "@/lib/stripe-config";

const deadlineLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" }).format(new Date(FOUNDING_DEADLINE));

type Interest = { tier: string; interval: "month" | "year" | "one_off"; label: string } | null;

const COMPARISON: { label: string; free: boolean; local: boolean; spotlight: boolean }[] = [
  { label: "Claimable listing with contact details & map", free: true, local: true, spotlight: true },
  { label: "Logo or 1 photo", free: true, local: true, spotlight: true },
  { label: "Google rating", free: true, local: true, spotlight: true },
  { label: "Verified badge", free: false, local: true, spotlight: true },
  { label: "Logo + up to 10 photos", free: false, local: true, spotlight: true },
  { label: "Opening hours, website & social links", free: false, local: true, spotlight: true },
  { label: "Google reviews on your page", free: false, local: true, spotlight: true },
  { label: "Offers & enquiry button", free: false, local: true, spotlight: true },
  { label: "Shown above free listings", free: false, local: true, spotlight: true },
  { label: `Top-${SPOTLIGHT_PER_CATEGORY} placement in your category`, free: false, local: false, spotlight: true },
  { label: "Homepage rotation", free: false, local: false, spotlight: true },
  { label: "1 Facebook post per month", free: false, local: false, spotlight: true },
  { label: "Quarterly 'Meet the business' feature", free: false, local: false, spotlight: true },
  { label: "Events & offers promoted", free: false, local: false, spotlight: true },
];

const Advertise = () => {
  const { town, townSlug } = useTown();
  const [params] = useSearchParams();
  const businessId = params.get("business_id");
  const businessName = params.get("business");
  const [interval, setInterval] = useState<BillingInterval>("month");
  const [loading, setLoading] = useState<string | null>(null);
  const [interest, setInterest] = useState<Interest>(null);
  const { data: count } = useBusinessCount(townSlug);
  const { data: foundingCount, isSuccess: foundingLoaded } = useFoundingCount();
  const founding = foundingLoaded && isFoundingOpen(foundingCount ?? 0);
  const placesLeft = foundingPlacesLeft(foundingCount ?? 0);

  useEffect(() => {
    if (params.get("canceled") === "true") toast("Checkout cancelled — nothing was charged.");
  }, [params]);

  const buy = async (tier: CheckoutTier, iv: BillingInterval, label: string, oneOff = false) => {
    if (!isPurchasable(tier, iv, founding)) {
      setInterest({ tier, interval: oneOff ? "one_off" : iv, label });
      return;
    }
    setLoading(tier);
    try {
      await startCheckout({ tier, interval: iv, town: townSlug, businessId });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't start checkout.");
    } finally {
      setLoading(null);
    }
  };

  const PlanCard = ({ plan }: { plan: PlanTier }) => {
    const cfg = PLANS[plan];
    const paid = plan !== "free";
    const showFounding = paid && founding && cfg.foundingPrice;
    const price = showFounding ? cfg.foundingPrice![interval] : cfg.price[interval];
    const highlighted = plan === "local";
    const purchasable = paid && isPurchasable(plan as PaidPlan, interval, founding);
    return (
      <div className={cn(
        "relative flex flex-col rounded-3xl border bg-card p-6 md:p-8 shadow-sm",
        highlighted ? "border-primary ring-1 ring-primary" : plan === "spotlight" ? "border-gold/60" : "border-border/70",
      )}>
        {highlighted && <span className="absolute -top-3 left-6 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary-foreground">Most popular</span>}
        <p className="eyebrow mb-2">{cfg.name}</p>
        <p className="text-sm text-muted-foreground">{cfg.tagline}</p>
        <div className="mt-5 flex items-baseline gap-2">
          <span className="font-display text-5xl font-semibold text-foreground">{formatGBP(price)}</span>
          {paid && <span className="text-muted-foreground">/{interval === "month" ? "month" : "year"}</span>}
        </div>
        {showFounding ? (
          <p className="mt-1 text-sm">
            <span className="text-muted-foreground line-through mr-2">{formatGBP(cfg.price[interval])}</span>
            <span className="font-semibold text-gold">Founding Member rate — locked in</span>
          </p>
        ) : paid ? (
          <p className="mt-1 text-sm text-muted-foreground">{interval === "year" ? "2 months free vs monthly" : "Billed monthly"}</p>
        ) : (
          <p className="mt-1 text-sm text-muted-foreground">Free for every local independent</p>
        )}
        {paid && <p className="mt-3 text-sm font-medium text-primary">{NO_MINIMUM_TERM}</p>}
        {paid && TRIAL_ENABLED && <p className="mt-1 text-sm text-muted-foreground">{TRIAL_DAYS}-day free trial</p>}

        <ul className="mt-6 space-y-3 flex-1">
          {visibleFeatures(plan).map((f) => (
            <li key={f.label} className="flex gap-3 text-sm text-foreground/85">
              <Check className="h-4 w-4 mt-0.5 shrink-0 text-primary" /> {f.label}
            </li>
          ))}
        </ul>

        <div className="mt-8">
          {!paid ? (
            <Button asChild variant="outline" className="w-full rounded-full h-12">
              <Link to={`/${townSlug}/add-listing`}>List for free</Link>
            </Button>
          ) : (
            <Button
              className={cn("w-full rounded-full h-12", plan === "spotlight" && "bg-gold text-primary-foreground hover:bg-gold/90")}
              variant={purchasable ? "default" : "outline"}
              disabled={loading === plan}
              onClick={() => buy(plan as PaidPlan, interval, `${cfg.name} (${interval === "month" ? "monthly" : "yearly"})`)}
            >
              {loading === plan && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {purchasable ? `Choose ${cfg.name}` : "Register interest"}
            </Button>
          )}
        </div>
      </div>
    );
  };

  const faqs = [
    { q: "Is there a minimum term?", a: `No. Local and Spotlight have no minimum term — cancel any time and your plan runs to the end of the period you've paid for. (The Site + Spotlight bundle is different: it has a ${SITE_SPOTLIGHT_BUNDLE.minimumTermLabel} because it includes a website build.)` },
    { q: "What is the Founding Member rate?", a: `The first ${FOUNDING_LIMIT} businesses to subscribe — or everyone who joins before ${deadlineLabel}, whichever comes first — get Local at ${formatGBP(PLANS.local.foundingPrice!.month)}/month and Spotlight at ${formatGBP(PLANS.spotlight.foundingPrice!.month)}/month. Your rate is locked in for as long as you stay subscribed.` },
    { q: "How does placement work?", a: `In each category, up to ${SPOTLIGHT_PER_CATEGORY} Spotlight businesses appear first. If more than ${SPOTLIGHT_PER_CATEGORY} businesses in a category are on Spotlight, the top spots rotate fairly each day. Local listings come next, then free listings. Listings are never ranked on anything we can't show you.` },
    { q: "How do I cancel or change my plan?", a: STRIPE_CUSTOMER_PORTAL_LOGIN_URL ? "Use the 'Manage subscription' link below — enter the email you paid with and Stripe will email you a secure login link to cancel, switch plan or update your card." : `Email us at any time and we'll cancel or change it for you — no questions asked.` },
    { q: "Do I need an account to pay?", a: "No. Choose a plan, pay securely with Stripe, and we'll link it to your listing. You can claim your listing at the same time." },
    { q: "Is my free listing really free?", a: "Yes. Every independent can have a free, claimable listing with contact details, a map, a logo or photo and your Google rating." },
  ];

  return (
    <Layout>
      <SEOHead
        title={`For businesses — get found in ${town.name} | Discover Local`}
        description={`List your ${town.name} business free, or upgrade to Local or Spotlight for more photos, reviews and top placement. No minimum term.`}
      />

      <section className="bg-gradient-to-b from-secondary to-background">
        <div className="container py-14 md:py-24 text-center max-w-3xl">
          <p className="eyebrow mb-4">For local businesses</p>
          <h1 className="text-4xl md:text-6xl text-balance">Get found by people who want to spend locally</h1>
          <p className="mt-5 text-lg text-muted-foreground">A free listing for every independent in {town.name}. Upgrade when you want more — {NO_MINIMUM_TERM.toLowerCase()}.</p>
          {businessName && (
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm text-foreground">
              <Store className="h-4 w-4 text-primary" /> Upgrading <strong className="font-semibold">{businessName}</strong>
            </p>
          )}
          <ul className="mt-10 grid grid-cols-2 gap-3 text-left md:grid-cols-4">
            {[
              { icon: MapPin, title: "Independent & local", text: `Made in and for ${town.name}` },
              { icon: Store, title: count ? `${count} real listings` : "Real listings", text: `Genuine ${town.name} businesses` },
              { icon: ShieldCheck, title: "Secure payments", text: "Processed by Stripe" },
              { icon: CalendarX, title: "Cancel any time", text: "No minimum term on plans" },
            ].map((t) => (
              <li key={t.title} className="rounded-2xl border border-border/70 bg-card p-4">
                <t.icon className="h-5 w-5 text-primary mb-2" />
                <p className="font-semibold text-sm text-foreground">{t.title}</p>
                <p className="text-xs text-muted-foreground">{t.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-padding pt-6">
        <div className="container">
          <Tabs defaultValue="listings">
            <TabsList className="mx-auto mb-10 flex w-full max-w-md rounded-full h-12 p-1">
              <TabsTrigger value="listings" className="flex-1 rounded-full h-10">Listings</TabsTrigger>
              <TabsTrigger value="website" className="flex-1 rounded-full h-10">Website builds</TabsTrigger>
            </TabsList>

            <TabsContent value="listings">
              {founding && (
                <div className="mx-auto mb-8 max-w-3xl rounded-2xl border border-gold/40 bg-accent/60 px-5 py-4 text-center">
                  <p className="font-display text-lg text-foreground">
                    <Sparkles className="inline h-4 w-4 mr-1.5 text-gold" />
                    Founding Member rate — {placesLeft} of {FOUNDING_LIMIT} founding places left
                  </p>
                  <p className="text-sm text-muted-foreground">Until {deadlineLabel} or until all {FOUNDING_LIMIT} places go. Locked in while you stay subscribed.</p>
                </div>
              )}

              <div className="mb-8 flex justify-center">
                <div role="radiogroup" aria-label="Billing period" className="inline-flex rounded-full border border-border bg-card p-1">
                  {(["month", "year"] as const).map((iv) => (
                    <button
                      key={iv}
                      role="radio"
                      aria-checked={interval === iv}
                      onClick={() => setInterval(iv)}
                      className={cn("rounded-full px-5 h-10 text-sm font-medium transition-colors", interval === iv ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
                    >
                      {iv === "month" ? "Monthly" : <>Yearly <span className={cn("ml-1 text-xs", interval === iv ? "text-primary-foreground/85" : "text-gold")}>2 months free</span></>}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-3 max-w-6xl mx-auto">
                <PlanCard plan="free" />
                <PlanCard plan="local" />
                <PlanCard plan="spotlight" />
              </div>

              {/* Comparison */}
              <div className="mx-auto mt-16 max-w-4xl">
                <h2 className="text-3xl text-center mb-6">Compare plans</h2>
                <div className="overflow-x-auto rounded-2xl border border-border/70 bg-card">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="p-4 text-left font-medium text-muted-foreground">Feature</th>
                        {(["free", "local", "spotlight"] as const).map((p) => (
                          <th key={p} className="p-4 text-center font-display text-base text-foreground">{PLANS[p].name}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {COMPARISON.map((row) => (
                        <tr key={row.label} className="border-b border-border/60 last:border-0">
                          <td className="p-4 text-foreground/85">{row.label}</td>
                          {(["free", "local", "spotlight"] as const).map((p) => (
                            <td key={p} className="p-4 text-center">
                              {row[p] ? <Check className="mx-auto h-4 w-4 text-primary" aria-label="Included" /> : <Minus className="mx-auto h-4 w-4 text-muted-foreground/50" aria-label="Not included" />}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="website">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <Globe className="mx-auto h-8 w-8 text-primary mb-3" />
                <h2 className="text-3xl md:text-4xl">Beautiful websites for small businesses</h2>
                <p className="mt-3 text-muted-foreground">One-off price, built for you. Mobile-friendly and set up for Google.</p>
              </div>
              <div className="grid gap-6 md:grid-cols-3 max-w-6xl mx-auto">
                {WEBSITE_PACKAGES.map((pkg) => {
                  const purchasable = isPurchasable(pkg.key);
                  return (
                    <div key={pkg.key} className="flex flex-col rounded-3xl border border-border/70 bg-card p-6 md:p-8 shadow-sm">
                      <p className="eyebrow mb-2">{pkg.name}</p>
                      <p className="text-sm text-muted-foreground">{pkg.tagline}</p>
                      <p className="mt-5"><span className="font-display text-5xl font-semibold">{formatGBP(pkg.price)}</span> <span className="text-muted-foreground">one-off</span></p>
                      <ul className="mt-6 space-y-3 flex-1">
                        {pkg.features.map((f) => (
                          <li key={f} className="flex gap-3 text-sm text-foreground/85"><Check className="h-4 w-4 mt-0.5 shrink-0 text-primary" /> {f}</li>
                        ))}
                      </ul>
                      <Button className="mt-8 w-full rounded-full h-12" variant={purchasable ? "default" : "outline"} disabled={loading === pkg.key}
                        onClick={() => buy(pkg.key, "month", `${pkg.name} website`, true)}>
                        {loading === pkg.key && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {purchasable ? `Buy ${pkg.name}` : "Register interest"}
                      </Button>
                    </div>
                  );
                })}
              </div>

              <div className="mx-auto mt-10 max-w-6xl rounded-3xl bg-primary p-6 md:p-10 text-primary-foreground md:flex md:items-center md:justify-between md:gap-10">
                <div className="max-w-xl">
                  <p className="eyebrow mb-2 text-primary-foreground/75">Bundle</p>
                  <h3 className="text-3xl text-primary-foreground">{SITE_SPOTLIGHT_BUNDLE.name}</h3>
                  <p className="mt-2 text-primary-foreground/85">{SITE_SPOTLIGHT_BUNDLE.tagline}.</p>
                  <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                    {SITE_SPOTLIGHT_BUNDLE.features.map((f) => (
                      <li key={f} className="flex gap-2 text-sm"><Check className="h-4 w-4 mt-0.5 shrink-0" /> {f}</li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6 md:mt-0 md:text-right shrink-0">
                  <p><span className="font-display text-4xl font-semibold">{formatGBP(SITE_SPOTLIGHT_BUNDLE.monthly)}</span>/month</p>
                  <p className="text-sm text-primary-foreground/85">+ {formatGBP(SITE_SPOTLIGHT_BUNDLE.setupFee)} setup</p>
                  <p className="mt-1 text-sm font-semibold">{SITE_SPOTLIGHT_BUNDLE.minimumTermLabel}</p>
                  <Button variant="secondary" className="mt-4 rounded-full h-12 px-6" disabled={loading === SITE_SPOTLIGHT_BUNDLE.key}
                    onClick={() => buy(SITE_SPOTLIGHT_BUNDLE.key, "month", SITE_SPOTLIGHT_BUNDLE.name)}>
                    {loading === SITE_SPOTLIGHT_BUNDLE.key && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isPurchasable(SITE_SPOTLIGHT_BUNDLE.key) ? "Get the bundle" : "Register interest"}
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* FAQ */}
          <div className="mx-auto mt-20 max-w-3xl">
            <h2 className="text-3xl text-center mb-6">Questions</h2>
            <Accordion type="single" collapsible className="rounded-2xl border border-border/70 bg-card px-5">
              {faqs.map((f) => (
                <AccordionItem key={f.q} value={f.q}>
                  <AccordionTrigger className="text-left font-display text-lg">{f.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            {STRIPE_CUSTOMER_PORTAL_LOGIN_URL && (
              <p className="mt-6 text-center">
                <Button asChild variant="outline" className="rounded-full">
                  <a href={STRIPE_CUSTOMER_PORTAL_LOGIN_URL} target="_blank" rel="noopener noreferrer">Manage subscription</a>
                </Button>
              </p>
            )}
          </div>
        </div>
      </section>

      {interest && (
        <RegisterInterestDialog
          open={!!interest}
          onOpenChange={(o) => !o && setInterest(null)}
          label={interest.label}
          tier={interest.tier}
          interval={interest.interval}
          town={townSlug}
          businessId={businessId}
          businessName={businessName}
        />
      )}
    </Layout>
  );
};

export default Advertise;
