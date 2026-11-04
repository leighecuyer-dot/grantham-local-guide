import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { readConsent, saveConsent, useConsent } from "@/lib/consent";
import { useTown } from "@/contexts/TownContext";

const CookieBanner = () => {
  const consent = useConsent();
  const { townSlug } = useTown();
  const [open, setOpen] = useState(false);
  const [manage, setManage] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    if (!consent) setOpen(true);
  }, [consent]);

  useEffect(() => {
    const show = () => {
      const c = readConsent();
      setAnalytics(c?.analytics ?? false);
      setMarketing(c?.marketing ?? false);
      setManage(true);
      setOpen(true);
    };
    window.addEventListener("dl-open-cookie-settings", show);
    return () => window.removeEventListener("dl-open-cookie-settings", show);
  }, []);

  if (!open) return null;

  const decide = (a: boolean, m: boolean) => {
    saveConsent({ analytics: a, marketing: m });
    setOpen(false);
    setManage(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie preferences"
      className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[60] mx-auto max-w-md rounded-2xl border border-border bg-card p-4 shadow-xl lg:bottom-5 lg:left-5 lg:right-auto lg:mx-0"
    >
      <p className="font-display text-base font-semibold text-foreground">Cookies</p>
      <p className="mt-1 text-sm text-muted-foreground">
        We use essential cookies to run the site. With your OK we'd also use cookies for ads and measuring visits.{" "}
        <Link to={`/${townSlug}/cookies`} className="underline">Learn more</Link>
      </p>

      {manage && (
        <div className="mt-4 space-y-3 border-t border-border pt-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <Label className="font-normal">Essential <span className="block text-xs text-muted-foreground">Always on — needed for the site to work</span></Label>
            <Switch checked disabled aria-label="Essential cookies (always on)" />
          </div>
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="c-analytics" className="font-normal">Analytics <span className="block text-xs text-muted-foreground">Helps us see which pages are useful</span></Label>
            <Switch id="c-analytics" checked={analytics} onCheckedChange={setAnalytics} />
          </div>
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="c-marketing" className="font-normal">Advertising <span className="block text-xs text-muted-foreground">Google AdSense and Facebook (Meta) Pixel</span></Label>
            <Switch id="c-marketing" checked={marketing} onCheckedChange={setMarketing} />
          </div>
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        {manage ? (
          <>
            <Button variant="outline" className="rounded-full" onClick={() => decide(false, false)}>Reject all</Button>
            <Button className="rounded-full" onClick={() => decide(analytics, marketing)}>Save choices</Button>
          </>
        ) : (
          <>
            <Button variant="outline" className="rounded-full" onClick={() => decide(false, false)}>Reject</Button>
            <Button className="rounded-full" onClick={() => decide(true, true)}>Accept</Button>
            <button className="col-span-2 text-sm text-muted-foreground underline underline-offset-4" onClick={() => setManage(true)}>
              Manage preferences
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default CookieBanner;
