import { makeCategoryIcons, CATEGORY_DESCRIPTIONS } from "@/config/categories";
import { Link } from "react-router-dom";
import { ArrowRight, Coffee, Utensils, Scissors, Sparkles, ShoppingBag, Wrench, Baby, Briefcase, Dumbbell, Trophy, Monitor, Hotel, Heart, Beer } from "lucide-react";
import { Button } from "@/components/ui/button";
import Layout from "@/components/Layout";
import BusinessCard, { BusinessGridSkeleton } from "@/components/BusinessCard";
import SearchBar from "@/components/SearchBar";
import AdBanner from "@/components/AdBanner";
import SEOHead from "@/components/SEOHead";
import NewsletterSignup from "@/components/NewsletterSignup";
import { CATEGORIES, Category, getCategorySlug } from "@/types/business";
import { useFeaturedBusinesses, useLatestBusinesses, useTrendingBusinesses, useBusinessCount, useCategoryCounts } from "@/hooks/useBusinesses";
import { useTown } from "@/contexts/TownContext";
import { DEFAULT_HERO_IMAGE } from "@/config/site";
import type { Business } from "@/types/business";
import { spotlightRotation } from "@/lib/ranking";
import { PLANS } from "@/lib/stripe-config";

const categoryIcons = makeCategoryIcons("w-5 h-5");


const SectionHeader = ({ eyebrow, title, subtitle, link }: { eyebrow: string; title: string; subtitle?: string; link?: { to: string; label: string } }) => (
  <div className="mb-8 md:mb-12 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
    <div className="max-w-2xl">
      <p className="eyebrow mb-3">{eyebrow}</p>
      <h2 className="text-3xl md:text-4xl text-balance">{title}</h2>
      {subtitle && <p className="mt-3 text-muted-foreground md:text-lg">{subtitle}</p>}
    </div>
    {link && (
      <Link to={link.to} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline underline-offset-4">
        {link.label} <ArrowRight className="h-4 w-4" />
      </Link>
    )}
  </div>
);

const BusinessGrid = ({ loading, items, empty }: { loading: boolean; items: Business[]; empty: string }) => (
  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 md:gap-7">
    {loading ? (
      <BusinessGridSkeleton count={3} />
    ) : items.length === 0 ? (
      <p className="col-span-full py-8 text-center text-muted-foreground">{empty}</p>
    ) : (
      items.map((b) => <BusinessCard key={b.id} business={b} />)
    )}
  </div>
);

const Index = () => {
  const { town, townSlug } = useTown();
  const { data: spotlightRaw = [], isLoading: featuredLoading } = useFeaturedBusinesses(townSlug);
  const featured = spotlightRotation(spotlightRaw);
  const { data: latest = [], isLoading: latestLoading } = useLatestBusinesses(townSlug, 6);
  const { data: trending = [], isLoading: trendingLoading } = useTrendingBusinesses(townSlug, 6);
  const { data: count } = useBusinessCount(townSlug);
  const { data: catCounts } = useCategoryCounts(townSlug);
  const liveCategories = CATEGORIES.filter((c) => (catCounts?.[c] ?? 0) > 0);
  const heroChips = (liveCategories.length ? [...liveCategories].sort((a, b) => (catCounts![b] ?? 0) - (catCounts![a] ?? 0)) : []).slice(0, 6);
  const heroImage = town.heroImage ?? DEFAULT_HERO_IMAGE;

  return (
    <Layout>
      <SEOHead
        title={`Discover the best of ${town.name} | Discover Local`}
        description={`${town.name}'s independent business guide — cafés, restaurants, salons, trades and local services in ${town.postcode}.`}
      />

      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <img
          src={heroImage}
          alt={`${town.name} skyline`}
          className="absolute inset-0 -z-10 h-full w-full object-cover"
          fetchPriority="high"
        />
        <div className="absolute inset-0 -z-10 bg-hero-overlay" />
        <div className="container pt-20 pb-14 md:pt-32 md:pb-24">
          <div className="max-w-3xl">
            <p className="eyebrow mb-4 text-primary-foreground/85">{town.name}'s independent business guide</p>
            <h1 className="text-[2.6rem] leading-[1.05] sm:text-5xl md:text-7xl font-semibold text-primary-foreground text-balance">
              Discover the best of {town.name}
            </h1>
            <p className="mt-4 md:mt-6 max-w-xl text-base md:text-xl text-primary-foreground/90">
              Spend local. Discover better — a curated guide to the places locals love.
            </p>
            <div className="mt-7 md:mt-10 max-w-2xl">
              <SearchBar placeholder="Search businesses or categories…" showButton />
            </div>
            <div className="mt-5 -mx-5 px-5 flex gap-2 overflow-x-auto scrollbar-none md:mx-0 md:px-0 md:flex-wrap">
              {heroChips.map((c) => (
                <Link
                  key={c}
                  to={`/${townSlug}/category/${getCategorySlug(c)}`}
                  className="shrink-0 rounded-full border border-primary-foreground/30 bg-primary-foreground/10 px-4 py-2 text-sm font-medium text-primary-foreground backdrop-blur-sm hover:bg-primary-foreground/20 transition-colors"
                >
                  {c}
                </Link>
              ))}
            </div>
            {count ? (
              <p className="mt-8 text-sm text-primary-foreground/80">
                <span className="font-display text-2xl font-semibold text-primary-foreground mr-2">{count}</span>
                local businesses listed
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* Featured */}
      {(featuredLoading || featured.length > 0) && (
        <section className="section-padding">
          <div className="container">
            <SectionHeader
              eyebrow={PLANS.spotlight.name}
              title={`In the spotlight in ${town.name}`}
              subtitle="Local independents featured on Discover Local — rotating daily."
              link={{ to: `/${townSlug}/categories`, label: "View all" }}
            />
            <BusinessGrid loading={featuredLoading} items={featured.slice(0, 6)} empty="" />
          </div>
        </section>
      )}

      {/* Categories */}
      <section className="section-padding bg-secondary/60 border-y border-border/60">
        <div className="container">
          <SectionHeader eyebrow="Browse" title="Explore by category" subtitle={`Find exactly what you need in ${town.name}.`} />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5 md:gap-4">
            {liveCategories.map((category) => (
              <Link
                key={category}
                to={`/${townSlug}/category/${getCategorySlug(category)}`}
                className="group flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 md:p-5 transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  {categoryIcons[category]}
                </span>
                <span className="font-display text-base md:text-lg font-medium leading-tight text-foreground">{category}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular */}
      <section className="section-padding">
        <div className="container">
          <SectionHeader eyebrow="Popular" title="Most viewed this week" subtitle={`What ${town.name} is looking at right now.`} />
          <BusinessGrid loading={trendingLoading} items={trending} empty="No businesses listed yet." />
        </div>
      </section>

      {/* New */}
      <section className="section-padding pt-0">
        <div className="container">
          <SectionHeader eyebrow="Just added" title="New to the guide" subtitle="The latest independents to join Discover Local." />
          <BusinessGrid loading={latestLoading} items={latest} empty="No businesses listed yet." />
        </div>
      </section>

      <div className="container flex justify-center">
        <AdBanner />
      </div>

      {/* Newsletter */}
      <section className="pb-16 md:pb-20">
        <div className="container">
          <div className="mx-auto max-w-2xl rounded-3xl border border-border/70 bg-card px-6 py-10 text-center md:px-12 md:py-14">
            <p className="eyebrow mb-3">The newsletter</p>
            <h2 className="text-3xl md:text-4xl text-balance">The best of {town.name}, in your inbox</h2>
            <p className="mt-3 mb-6 text-muted-foreground">New independents and local finds — no spam.</p>
            <NewsletterSignup className="text-left" />
          </div>
        </div>
      </section>

      {/* Subtle business band */}
      <section className="pb-16 md:pb-24">
        <div className="container">
          <div className="flex flex-col gap-6 rounded-3xl bg-primary px-6 py-10 md:flex-row md:items-center md:justify-between md:px-12 md:py-14">
            <div className="max-w-xl">
              <p className="eyebrow mb-3 text-primary-foreground/75">For local businesses</p>
              <h2 className="text-3xl md:text-4xl text-primary-foreground">Own an independent in {town.name}?</h2>
              <p className="mt-3 text-primary-foreground/85">
                Get discovered by people who want to spend locally. Free listings for every independent — upgrade any time, no minimum term.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" variant="secondary" className="rounded-full h-12 px-6">
                <Link to={`/${townSlug}/add-listing`}>List your business</Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="rounded-full h-12 px-6 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
                <Link to={`/${townSlug}/advertise`}>
                  See options <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
