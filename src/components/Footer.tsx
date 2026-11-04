import { Link } from "react-router-dom";
import { Facebook } from "lucide-react";
import { useTown } from "@/contexts/TownContext";
import { LogoMark } from "@/components/Header";
import NewsletterSignup from "@/components/NewsletterSignup";
import { useCategoryCounts } from "@/hooks/useBusinesses";
import { CATEGORIES, getCategorySlug } from "@/types/business";
import { CONTACT_EMAIL, FACEBOOK_PAGE_URL } from "@/config/site";
import { openCookieSettings } from "@/lib/consent";

const Footer = () => {
  const { town, townSlug } = useTown();
  const { data: counts } = useCategoryCounts(townSlug);
  const popular = CATEGORIES.filter((c) => (counts?.[c] ?? 0) > 0)
    .sort((a, b) => (counts![b] ?? 0) - (counts![a] ?? 0))
    .slice(0, 6);

  const linkCls = "text-sm text-muted-foreground hover:text-primary transition-colors";

  return (
    <footer className="border-t border-border bg-secondary/50">
      <div className="container py-12 md:py-16">
        <div className="mb-12 grid gap-6 border-b border-border pb-12 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="text-2xl md:text-3xl">Stay in the loop</h2>
            <p className="mt-2 text-muted-foreground">New independents in {town.name}, straight to your inbox.</p>
          </div>
          <NewsletterSignup />
        </div>

        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to={`/${townSlug}`} className="mb-4 flex items-center gap-2.5">
              <LogoMark />
              <span className="font-display text-xl font-semibold text-foreground">Discover Local</span>
            </Link>
            <p className="max-w-sm text-sm text-muted-foreground">
              A curated guide to independent businesses in {town.name}. Listings are chosen for quality and local recommendation.
            </p>
            <a href={`mailto:${CONTACT_EMAIL}`} className={`${linkCls} mt-3 inline-block`}>{CONTACT_EMAIL}</a>
            {FACEBOOK_PAGE_URL && (
              <a href={FACEBOOK_PAGE_URL} target="_blank" rel="noopener noreferrer" aria-label="Discover Local on Facebook" className="mt-4 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card hover:bg-secondary">
                <Facebook className="h-5 w-5" />
              </a>
            )}
          </div>

          <nav aria-label="Footer">
            <h3 className="mb-4 text-base">Explore</h3>
            <ul className="space-y-2">
              <li><Link to={`/${townSlug}/categories`} className={linkCls}>Browse</Link></li>
              <li><Link to={`/${townSlug}/local-guides`} className={linkCls}>Local Guides</Link></li>
              <li><Link to={`/${townSlug}/add-listing`} className={linkCls}>List your business</Link></li>
              <li><Link to={`/${townSlug}/advertise`} className={linkCls}>For Businesses</Link></li>
              <li><Link to={`/${townSlug}/about`} className={linkCls}>About</Link></li>
              <li><Link to={`/${townSlug}/contact`} className={linkCls}>Contact</Link></li>
            </ul>
          </nav>

          {popular.length > 0 && (
            <nav aria-label="Popular categories">
              <h3 className="mb-4 text-base">Popular categories</h3>
              <ul className="space-y-2">
                {popular.map((c) => (
                  <li key={c}><Link to={`/${townSlug}/category/${getCategorySlug(c)}`} className={linkCls}>{c}</Link></li>
                ))}
              </ul>
            </nav>
          )}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} Discover Local</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <Link to={`/${townSlug}/privacy`} className="hover:text-primary">Privacy</Link>
            <Link to={`/${townSlug}/cookies`} className="hover:text-primary">Cookies</Link>
            <Link to={`/${townSlug}/terms`} className="hover:text-primary">Terms</Link>
            <button type="button" onClick={openCookieSettings} className="hover:text-primary">Cookie settings</button>
            <Link to="/admin" className="hover:text-primary">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
