import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle, Loader2, Search } from "lucide-react";
import Layout from "@/components/Layout";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { useTown } from "@/contexts/TownContext";
import { useBusinesses } from "@/hooks/useBusinesses";
import { PLANS, STRIPE_CUSTOMER_PORTAL_LOGIN_URL, WEBSITE_PACKAGES, SITE_SPOTLIGHT_BUNDLE } from "@/lib/stripe-config";
import { toast } from "sonner";

interface SessionInfo {
  paid: boolean;
  mode: "subscription" | "payment";
  tier: string | null;
  founding: boolean;
  business: { name: string; slug: string } | null;
  needs_listing: boolean;
}

const tierName = (tier: string | null) => {
  if (tier === "local" || tier === "spotlight") return PLANS[tier].name;
  if (tier === SITE_SPOTLIGHT_BUNDLE.key) return SITE_SPOTLIGHT_BUNDLE.name;
  return WEBSITE_PACKAGES.find((p) => p.key === tier)?.name ? `${WEBSITE_PACKAGES.find((p) => p.key === tier)!.name} website` : "your order";
};

const AdvertiseSuccess = () => {
  const { townSlug } = useTown();
  const [params] = useSearchParams();
  const sessionId = params.get("session_id") ?? "";
  const [query, setQuery] = useState("");
  const [linking, setLinking] = useState<string | null>(null);
  const [linked, setLinked] = useState<{ name: string; slug: string } | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["checkout-session", sessionId],
    enabled: !!sessionId,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("checkout-session", { body: { action: "get", session_id: sessionId } });
      if (error) throw error;
      return data as SessionInfo;
    },
  });
  const { data: businesses = [] } = useBusinesses(townSlug);
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q.length < 2 ? [] : businesses.filter((b) => b.name.toLowerCase().includes(q)).slice(0, 6);
  }, [businesses, query]);

  const link = async (businessId: string) => {
    setLinking(businessId);
    const { data: res, error } = await supabase.functions.invoke("checkout-session", { body: { action: "link", session_id: sessionId, business_id: businessId } });
    setLinking(null);
    if (error || !res?.ok) { toast.error("Couldn't link that listing — please contact us and we'll sort it."); return; }
    setLinked(res.business);
  };

  const business = linked ?? data?.business ?? null;

  return (
    <Layout>
      <SEOHead title="Thank you | Discover Local" description="Your payment was successful." />
      <section className="section-padding">
        <div className="container max-w-2xl">
          {!sessionId || error ? (
            <div className="text-center">
              <h1 className="text-3xl mb-3">We couldn't find that payment</h1>
              <p className="text-muted-foreground mb-6">If you've just paid, you'll get a receipt from Stripe by email. Contact us if anything looks wrong.</p>
              <Button asChild className="rounded-full"><Link to={`/${townSlug}/advertise`}>Back to plans</Link></Button>
            </div>
          ) : isLoading ? (
            <Skeleton className="h-48 w-full rounded-3xl" />
          ) : (
            <div className="rounded-3xl border border-border/70 bg-card p-6 md:p-10 text-center">
              <CheckCircle className="mx-auto mb-4 h-12 w-12 text-primary" />
              <p className="eyebrow mb-2">{data?.paid ? "Payment received" : "Processing"}</p>
              <h1 className="text-3xl md:text-4xl">Thank you — {tierName(data?.tier ?? null)}</h1>
              {data?.founding && <p className="mt-2 text-sm font-semibold text-gold">Founding Member rate locked in while you stay subscribed</p>}
              <p className="mt-4 text-muted-foreground">A receipt is on its way from Stripe.{data?.mode === "payment" ? " We'll be in touch shortly to start your website." : ""}</p>

              {business ? (
                <Button asChild className="mt-8 rounded-full h-12 px-6">
                  <Link to={`/${townSlug}/business/${business.slug}`}>View {business.name}</Link>
                </Button>
              ) : data?.needs_listing ? (
                <div className="mt-8 text-left">
                  <h2 className="text-xl mb-1">Which listing is yours?</h2>
                  <p className="text-sm text-muted-foreground mb-4">Pick your business so we can apply your plan. Not listed yet? <Link to={`/${townSlug}/add-listing`} className="text-primary underline">Add it here</Link>.</p>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input className="pl-9 h-11" placeholder="Search your business name…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search your business" />
                  </div>
                  <ul className="mt-3 space-y-2">
                    {matches.map((b) => (
                      <li key={b.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/70 p-3">
                        <span className="min-w-0"><span className="block font-medium truncate">{b.name}</span><span className="block text-xs text-muted-foreground truncate">{b.address}</span></span>
                        <Button size="sm" className="rounded-full shrink-0" disabled={!!linking} onClick={() => link(b.id)}>
                          {linking === b.id && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />} This is mine
                        </Button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {STRIPE_CUSTOMER_PORTAL_LOGIN_URL && data?.mode === "subscription" && (
                <p className="mt-8 text-sm text-muted-foreground">
                  Need to change or cancel later?{" "}
                  <a href={STRIPE_CUSTOMER_PORTAL_LOGIN_URL} target="_blank" rel="noopener noreferrer" className="text-primary underline">Manage subscription</a>
                </p>
              )}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default AdvertiseSuccess;
