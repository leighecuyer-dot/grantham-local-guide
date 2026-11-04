import { useEffect } from "react";
import { ADSENSE_CLIENT_ID } from "@/config/site";
import { useConsent } from "@/lib/consent";

interface AdBannerProps {
  size?: "leaderboard" | "rectangle" | "skyscraper" | "banner";
  className?: string;
}

/** Renders nothing until an AdSense client ID is configured AND the visitor has accepted advertising cookies. */
const AdBanner = ({ className }: AdBannerProps) => {
  const consent = useConsent();
  const allowed = !!ADSENSE_CLIENT_ID && !!consent?.marketing;

  useEffect(() => {
    if (!allowed) return;
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
    } catch { /* ignore */ }
  }, [allowed]);

  if (!allowed) return null;
  return (
    <ins
      className={`adsbygoogle block ${className ?? ""}`}
      data-ad-client={ADSENSE_CLIENT_ID}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
};

export default AdBanner;
