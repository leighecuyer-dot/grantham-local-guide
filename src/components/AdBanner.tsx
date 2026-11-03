import { ADSENSE_CLIENT_ID } from "@/config/site";

interface AdBannerProps {
  size?: "leaderboard" | "rectangle" | "skyscraper" | "banner";
  className?: string;
}

/** Renders nothing until a real AdSense client ID is configured in src/config/site.ts. */
const AdBanner = ({ className }: AdBannerProps) => {
  if (!ADSENSE_CLIENT_ID) return null;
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
