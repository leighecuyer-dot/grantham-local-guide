import { useParams, Link } from "react-router-dom";
import { MapPin, Phone, Globe, Mail, ChevronLeft, Navigation, Star, ExternalLink, Facebook, Instagram, Clock, Store, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import Layout from "@/components/Layout";
import BusinessCard from "@/components/BusinessCard";
import AdBanner from "@/components/AdBanner";
import SEOHead from "@/components/SEOHead";
import VerifiedBadge from "@/components/VerifiedBadge";
import FavoriteButton from "@/components/FavoriteButton";
import { useTown } from "@/contexts/TownContext";
import { useBusinessBySlug, useBusinessesByCategory } from "@/hooks/useBusinesses";
import { getCategorySlug, type Business as BusinessT } from "@/types/business";
import { getBusinessImage, isPlaceholderImage } from "@/lib/categoryPlaceholders";
import { getOpenStatus } from "@/lib/openStatus";
import { cn } from "@/lib/utils";
import { SITE_URL } from "@/config/site";
import { hasPaidFeatures, effectivePlan } from "@/lib/ranking";
import { PLANS } from "@/lib/stripe-config";
import { MessageSquare, Sparkles } from "lucide-react";

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.59c.27 0 .53.04.77.12V9.77a5.7 5.7 0 1 0 4.91 5.63V9.01a7.3 7.3 0 0 0 4.26 1.36V7.29a4.28 4.28 0 0 1-3.2-1.47z" />
  </svg>
);

const Stars = ({ rating, size = "h-4 w-4" }: { rating: number; size?: string }) => (
  <span className="inline-flex items-center gap-0.5" aria-hidden="true">
    {[1, 2, 3, 4, 5].map((i) => (
      <Star key={i} className={cn(size, i <= Math.round(rating) ? "fill-brand-google-star text-brand-google-star" : "fill-muted text-muted")} />
    ))}
  </span>
);

const ensureUrl = (u: string) => (/^https?:\/\//i.test(u) ? u : `https://${u}`);
const instagramUrl = (v: string) => (v.startsWith("http") ? v : `https://instagram.com/${v.replace(/^@/, "")}`);

const directionsUrl = (b: BusinessT) =>
  b.googlePlaceId
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${b.name}, ${b.address}`)}&destination_place_id=${encodeURIComponent(b.googlePlaceId)}`
    : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${b.name}, ${b.address}`)}`;

const reviewsUrl = (b: BusinessT) =>
  b.googleMapsUrl ||
  b.googleReviewsUrl ||
  (b.googlePlaceId
    ? `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(b.googlePlaceId)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.name} ${b.address}`)}`);

const buildJsonLd = (b: BusinessT, pageUrl: string) => {
  const dayMap: Record<string, string> = { monday: "Mo", tuesday: "Tu", wednesday: "We", thursday: "Th", friday: "Fr", saturday: "Sa", sunday: "Su" };
  const openingHours = b.openingHours
    ? DAYS.flatMap((d) => {
        const v = b.openingHours?.[d];
        if (!v || /closed/i.test(v)) return [];
        return v.split(",").map((r) => `${dayMap[d]} ${r.trim().replace(/\s*[-–]\s*/, "-")}`);
      })
    : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: b.name,
    url: pageUrl,
    image: b.image && !isPlaceholderImage(b.image) ? b.image : undefined,
    telephone: b.phone,
    email: b.email,
    address: { "@type": "PostalAddress", streetAddress: b.address, addressCountry: "GB" },
    geo: b.latitude && b.longitude ? { "@type": "GeoCoordinates", latitude: b.latitude, longitude: b.longitude } : undefined,
    openingHours: openingHours?.length ? openingHours : undefined,
    sameAs: [b.website, b.facebookUrl, b.instagram && instagramUrl(b.instagram), b.tiktokUrl].filter(Boolean),
    aggregateRating:
      b.googleRating && b.reviewCount
        ? { "@type": "AggregateRating", ratingValue: b.googleRating, reviewCount: b.reviewCount, bestRating: 5 }
        : undefined,
  };
};

const InfoRow = ({ icon: Icon, label, children, href, external }: { icon: React.ElementType; label: string; children: React.ReactNode; href?: string; external?: boolean }) => {
  const content = (
    <>
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-muted-foreground">{label}</span>
        <span className="block break-words [overflow-wrap:anywhere] font-medium text-foreground">{children}</span>
      </span>
    </>
  );
  return href ? (
    <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} className="flex items-start gap-3 rounded-xl p-2 -mx-2 hover:bg-secondary/70 transition-colors">
      {content}
    </a>
  ) : (
    <div className="flex items-start gap-3 p-2 -mx-2">{content}</div>
  );
};

const Business = () => {
  const { slug } = useParams<{ slug: string }>();
  const { town, townSlug } = useTown();
  const { data: business, isLoading } = useBusinessBySlug(slug || "");
  const { data: categoryBusinesses = [] } = useBusinessesByCategory(business?.category || "Café", townSlug);
  const related = categoryBusinesses.filter((b) => b.id !== business?.id).slice(0, 3);

  if (isLoading) {
    return (
      <Layout>
        <Skeleton className="h-64 md:h-96 w-full rounded-none" />
        <div className="container py-10 space-y-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-5 w-1/2" />
        </div>
      </Layout>
    );
  }

  if (!business) {
    return (
      <Layout>
        <div className="container py-24 text-center">
          <h1 className="text-4xl mb-4">Business not found</h1>
          <p className="text-muted-foreground mb-8 text-lg">Sorry, we couldn't find that business.</p>
          <Button asChild size="lg" className="rounded-full">
            <Link to={`/${townSlug}/categories`}>Browse the guide</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const heroSrc = !isPlaceholderImage(business.image)
    ? business.image
    : business.googlePhotoUrl || getBusinessImage(business.image, business.category);
  const status = getOpenStatus(business.openingHours);
  const todayKey = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "long" }).format(new Date()).toLowerCase();
  const hasHours = business.openingHours && Object.values(business.openingHours).some(Boolean);
  const paid = hasPaidFeatures(business);
  const plan = effectivePlan(business);
  // Local/Spotlight-only: Google reviews block, gallery, offers, enquiry button.
  const reviews = paid ? (business.googleReviews ?? []).filter((r) => r && r.text).slice(0, 5) : [];
  const gallery = paid ? (business.gallery ?? []).filter(Boolean).slice(0, 10) : [];
  const offers = paid ? business.offers : undefined;
  const enquiryHref = paid && business.email
    ? `mailto:${business.email}?subject=${encodeURIComponent(`Enquiry via Discover Local`)}`
    : undefined;
  const upgradeHref = `/${townSlug}/advertise?business_id=${business.id}&business=${encodeURIComponent(business.name)}`;
  const mapQuery = encodeURIComponent(`${business.name}, ${business.address}`);
  const pageUrl = `${SITE_URL}/${townSlug}/business/${business.slug}`;
  const socials = [
    business.facebookUrl && { href: ensureUrl(business.facebookUrl), label: "Facebook", icon: Facebook },
    business.instagram && { href: instagramUrl(business.instagram), label: "Instagram", icon: Instagram },
    business.tiktokUrl && { href: ensureUrl(business.tiktokUrl), label: "TikTok", icon: TikTokIcon },
  ].filter(Boolean) as { href: string; label: string; icon: React.ElementType }[];

  const actions = [
    business.phone && { href: `tel:${business.phone.replace(/\s+/g, "")}`, label: "Call", icon: Phone },
    business.address && { href: directionsUrl(business), label: "Directions", icon: Navigation, external: true },
    business.website && { href: ensureUrl(business.website), label: "Website", icon: Globe, external: true },
  ].filter(Boolean) as { href: string; label: string; icon: React.ElementType; external?: boolean }[];

  return (
    <Layout>
      <SEOHead
        title={`${business.name} | ${business.category} in ${town.name}`}
        description={business.description.substring(0, 155)}
        keywords={`${business.name}, ${business.category.toLowerCase()}, ${town.name}, local business`}
        ogImage={heroSrc}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJsonLd(business, pageUrl)) }} />

      {/* Hero */}
      <div className="relative h-60 sm:h-80 lg:h-[26rem] overflow-hidden bg-muted">
        <img src={heroSrc} alt={business.name} className="h-full w-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/10 to-ink/20" />
        <Link
          to={`/${townSlug}/category/${getCategorySlug(business.category)}`}
          className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-background/90 px-3 py-1.5 text-sm font-medium text-foreground backdrop-blur-sm"
        >
          <ChevronLeft className="h-4 w-4" /> {business.category}
        </Link>
      </div>

      <div className="container relative">
        {business.logoUrl && (
          <img
            src={business.logoUrl}
            alt={`${business.name} logo`}
            className="absolute -top-12 left-5 md:left-8 h-24 w-24 rounded-2xl border-4 border-background bg-card object-contain shadow-lg"
          />
        )}

        <div className={cn("grid gap-10 lg:grid-cols-3 pb-12", business.logoUrl ? "pt-16" : "pt-8")}>
          <div className="lg:col-span-2 min-w-0">
            {/* Title */}
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="eyebrow">{business.category}</span>
              {business.verified && <VerifiedBadge />}
              {plan !== "free" && (
                <span className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider", plan === "spotlight" ? "bg-gold text-primary-foreground" : "bg-accent text-primary")}>
                  {PLANS[plan].name}
                </span>
              )}
            </div>
            <div className="flex min-w-0 items-start justify-between gap-4">
              <h1 lang="en-GB" className="min-w-0 text-[clamp(1.75rem,7vw,3rem)] leading-[1.1] md:leading-tight break-words [overflow-wrap:anywhere] hyphens-auto text-balance">{business.name}</h1>
              <FavoriteButton businessId={business.id} size="md" className="hidden lg:flex shrink-0" />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              {business.googleRating ? (
                <a href={reviewsUrl(business)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:underline" aria-label={`Rated ${business.googleRating.toFixed(1)} out of 5 on Google`}>
                  <span className="font-semibold text-foreground">{business.googleRating.toFixed(1)}</span>
                  <Stars rating={business.googleRating} />
                  {business.reviewCount ? <span className="text-muted-foreground">({business.reviewCount} Google reviews)</span> : <span className="text-muted-foreground">on Google</span>}
                </a>
              ) : null}
              {status !== "unknown" && (
                <span className={cn("inline-flex items-center gap-1.5 font-medium", status === "open" ? "text-primary" : "text-destructive")}>
                  <span className={cn("h-2 w-2 rounded-full", status === "open" ? "bg-primary" : "bg-destructive")} />
                  {status === "open" ? "Open now" : "Closed now"}
                </span>
              )}
              <span className="inline-flex min-w-0 items-start gap-1 text-muted-foreground break-words [overflow-wrap:anywhere]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> <span className="min-w-0">{business.address}</span>
              </span>
            </div>

            {/* Desktop actions */}
            {actions.length > 0 && (
              <div className="mt-6 hidden lg:flex flex-wrap gap-3">
                {actions.map((a) => (
                  <Button key={a.label} asChild variant={a.label === "Call" ? "default" : "outline"} className="rounded-full h-11 px-5">
                    <a href={a.href} target={a.external ? "_blank" : undefined} rel={a.external ? "noopener noreferrer" : undefined}>
                      <a.icon className="h-4 w-4 mr-2" /> {a.label}
                    </a>
                  </Button>
                ))}
                {enquiryHref && (
                  <Button asChild variant="outline" className="rounded-full h-11 px-5">
                    <a href={enquiryHref}><MessageSquare className="h-4 w-4 mr-2" /> Send an enquiry</a>
                  </Button>
                )}
              </div>
            )}
            {enquiryHref && (
              <Button asChild className="mt-6 w-full rounded-full h-11 lg:hidden">
                <a href={enquiryHref}><MessageSquare className="h-4 w-4 mr-2" /> Send an enquiry</a>
              </Button>
            )}

            <p className="mt-8 text-lg leading-relaxed text-foreground/85">{business.description}</p>

            {offers && (
              <div className="mt-6 flex gap-3 rounded-2xl border border-gold/30 bg-accent/60 p-5">
                <Tag className="h-5 w-5 shrink-0 text-gold" />
                <div>
                  <p className="font-display font-semibold text-foreground">Current offer</p>
                  <p className="text-sm text-foreground/80 whitespace-pre-line">{offers}</p>
                </div>
              </div>
            )}

            {/* Gallery */}
            {gallery.length > 0 && (
              <section className="mt-10" aria-label="Photo gallery">
                <h2 className="text-2xl mb-4">Gallery</h2>
                <Carousel opts={{ align: "start" }} className="relative">
                  <CarouselContent>
                    {gallery.map((src, i) => (
                      <CarouselItem key={src + i} className="basis-[85%] sm:basis-1/2">
                        <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                          <img src={src} alt={`${business.name} photo ${i + 1}`} loading="lazy" className="h-full w-full object-cover" />
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious className="hidden md:flex left-2" />
                  <CarouselNext className="hidden md:flex right-2" />
                </Carousel>
              </section>
            )}

            {/* Map */}
            {business.address && (
              <section className="mt-10" aria-label="Map">
                <h2 className="text-2xl mb-4">Find them</h2>
                <div className="overflow-hidden rounded-2xl border border-border shadow-sm">
                  <iframe
                    title={`Map showing ${business.name}`}
                    className="block h-72 md:h-80 w-full"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                  />
                </div>
              </section>
            )}

            {/* Reviews */}
            <section className="mt-10" aria-label="Reviews">
              <div className="flex items-end justify-between gap-4 mb-4">
                <h2 className="text-2xl">Reviews</h2>
                {reviews.length > 0 && <span className="text-xs text-muted-foreground">Reviews from Google</span>}
              </div>
              {reviews.length > 0 ? (
                <>
                  <ul className="space-y-4">
                    {reviews.map((r, i) => (
                      <li key={i} className="rounded-2xl border border-border/70 bg-card p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {r.author_url ? (
                            <a href={r.author_url} target="_blank" rel="noopener noreferrer" className="font-medium text-foreground hover:underline">{r.author}</a>
                          ) : (
                            <span className="font-medium text-foreground">{r.author}</span>
                          )}
                          {r.relative_time && <span className="text-xs text-muted-foreground">{r.relative_time}</span>}
                        </div>
                        {typeof r.rating === "number" && (
                          <div className="mt-1" aria-label={`${r.rating} out of 5 stars`}><Stars rating={r.rating} size="h-3.5 w-3.5" /></div>
                        )}
                        <p className="mt-3 text-sm leading-relaxed text-foreground/85 line-clamp-6">{r.text}</p>
                      </li>
                    ))}
                  </ul>
                  <a href={reviewsUrl(business)} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline underline-offset-4">
                    Read all reviews on Google <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </>
              ) : (
                <a href={reviewsUrl(business)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card p-5 hover:bg-secondary/60 transition-colors">
                  <span>
                    <span className="block font-medium text-foreground">See reviews on Google</span>
                    <span className="block text-sm text-muted-foreground">Read what customers say about {business.name}.</span>
                  </span>
                  <ExternalLink className="h-4 w-4 text-muted-foreground" />
                </a>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <aside className="min-w-0 space-y-5 lg:sticky lg:top-24 self-start">
            <div className="rounded-2xl border border-border/70 bg-card p-5 md:p-6 shadow-sm">
              <h2 className="text-xl mb-3">Details</h2>
              <div className="space-y-1">
                {business.address && <InfoRow icon={MapPin} label="Address" href={directionsUrl(business)} external>{business.address}</InfoRow>}
                {business.phone && <InfoRow icon={Phone} label="Phone" href={`tel:${business.phone.replace(/\s+/g, "")}`}>{business.phone}</InfoRow>}
                {business.website && (
                  <InfoRow icon={Globe} label="Website" href={ensureUrl(business.website)} external>
                    {business.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                  </InfoRow>
                )}
                {business.email && <InfoRow icon={Mail} label="Email" href={`mailto:${business.email}`}><span className="break-all">{business.email}</span></InfoRow>}
              </div>

              {hasHours && (
                <div className="mt-5 border-t border-border pt-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-base"><Clock className="h-4 w-4" /> Opening hours</h3>
                    {status !== "unknown" && (
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", status === "open" ? "bg-primary text-primary-foreground" : "bg-destructive/10 text-destructive")}>
                        {status === "open" ? "Open now" : "Closed"}
                      </span>
                    )}
                  </div>
                  <dl className="space-y-1.5 text-sm">
                    {DAYS.map((d) => (
                      <div key={d} className={cn("flex justify-between gap-4", d === todayKey ? "font-semibold text-foreground" : "text-muted-foreground")}>
                        <dt className="capitalize">{d}</dt>
                        <dd className="text-right">{business.openingHours?.[d] || "Closed"}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-2 text-xs text-muted-foreground">UK time. Check with the business before travelling.</p>
                </div>
              )}

              {socials.length > 0 && (
                <div className="mt-5 flex gap-2 border-t border-border pt-5">
                  {socials.map((s) => (
                    <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`${business.name} on ${s.label}`} className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-background text-foreground hover:bg-secondary transition-colors">
                      <s.icon className="h-5 w-5" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-primary p-6 text-primary-foreground">
              <Store className="h-6 w-6 mb-3 opacity-90" />
              <h2 className="text-xl text-primary-foreground">Is this your business?</h2>
              <p className="mt-2 text-sm text-primary-foreground/85">Claim this listing to update details, photos and offers.</p>
              <Button asChild variant="secondary" className="mt-4 w-full rounded-full h-11">
                <Link to={`/${townSlug}/claim/${business.slug}`}>Claim this listing</Link>
              </Button>
              {plan !== "spotlight" && (
                <Button asChild variant="ghost" className="mt-2 w-full rounded-full h-11 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
                  <Link to={upgradeHref}><Sparkles className="h-4 w-4 mr-2" /> Upgrade this listing</Link>
                </Button>
              )}
            </div>
          </aside>
        </div>

        <div className="flex justify-center"><AdBanner /></div>

        {related.length > 0 && (
          <section className="border-t border-border py-12 md:py-16">
            <p className="eyebrow mb-2">More like this</p>
            <h2 className="text-3xl mb-8 break-words [overflow-wrap:anywhere]">Other {business.category.toLowerCase()} in {town.name}</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 md:gap-7">
              {related.map((b) => <BusinessCard key={b.id} business={b} />)}
            </div>
          </section>
        )}
      </div>

      {/* Mobile sticky action row (sits above the bottom bar) */}
      <div className="lg:hidden fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-border bg-background/95 backdrop-blur-md pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
        <div className="mx-auto flex w-full max-w-screen-sm items-center gap-1.5 px-3 py-2 min-[380px]:gap-2 min-[380px]:px-4">
          {actions.map((a) => (
            <a
              key={a.label}
              href={a.href}
              aria-label={a.label}
              target={a.external ? "_blank" : undefined}
              rel={a.external ? "noopener noreferrer" : undefined}
              className={cn(
                "flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-semibold transition-transform active:scale-95",
                a.label === "Call" ? "bg-primary text-primary-foreground" : "border border-border bg-card text-foreground"
              )}
            >
              <a.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="sr-only min-[380px]:not-sr-only truncate">{a.label}</span>
            </a>
          ))}
          <FavoriteButton businessId={business.id} size="md" className="h-11 w-11 min-w-[2.75rem] shrink-0" />
        </div>
      </div>
      <div className="lg:hidden h-[4.25rem]" aria-hidden="true" />
    </Layout>
  );
};

export default Business;
