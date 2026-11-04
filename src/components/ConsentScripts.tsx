import { useEffect } from "react";
import { ADSENSE_CLIENT_ID, FACEBOOK_PIXEL_ID } from "@/config/site";
import { useConsent } from "@/lib/consent";

const loadScript = (id: string, src: string) => {
  if (document.getElementById(id)) return;
  const s = document.createElement("script");
  s.id = id;
  s.async = true;
  s.src = src;
  s.crossOrigin = "anonymous";
  document.head.appendChild(s);
};

/** Loads non-essential third-party scripts only after the matching consent. Nothing loads before a choice. */
const ConsentScripts = () => {
  const consent = useConsent();
  const marketing = !!consent?.marketing;

  useEffect(() => {
    if (!marketing) return;
    if (ADSENSE_CLIENT_ID) {
      loadScript("adsense", `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADSENSE_CLIENT_ID)}`);
    }
    if (FACEBOOK_PIXEL_ID && !(window as unknown as { fbq?: unknown }).fbq) {
      // Standard Meta Pixel bootstrap
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const w = window as any;
      const fbq: any = function (...args: unknown[]) {
        fbq.callMethod ? fbq.callMethod(...args) : fbq.queue.push(args);
      };
      fbq.queue = [];
      fbq.loaded = true;
      fbq.version = "2.0";
      w.fbq = fbq;
      w._fbq = fbq;
      loadScript("fb-pixel", "https://connect.facebook.net/en_US/fbevents.js");
      w.fbq("init", FACEBOOK_PIXEL_ID);
      w.fbq("track", "PageView");
    }
  }, [marketing]);

  useEffect(() => {
    // Withdrawal: stop further pixel calls this session (scripts already loaded can't be unloaded).
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    if (consent && !consent.marketing && w.fbq) w.fbq("consent", "revoke");
    if (consent?.marketing && w.fbq) w.fbq("consent", "grant");
  }, [consent]);

  return null;
};

export default ConsentScripts;
