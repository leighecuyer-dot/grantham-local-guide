import granthamHero from "@/assets/grantham-skyline.jpg";

/** Google AdSense publisher ID (e.g. "ca-pub-1234567890"). Leave empty to hide all ad slots. */
export const ADSENSE_CLIENT_ID = "";

export interface Town {
  slug: string;
  name: string;
  postcode: string;
  /** Hero photo for the town's home page. Falls back to DEFAULT_HERO_IMAGE. */
  heroImage?: string;
}

export const DEFAULT_HERO_IMAGE = granthamHero;

/** Single source of truth for supported towns. The first entry is the default. */
export const TOWNS: Town[] = [
  { slug: "grantham", name: "Grantham", postcode: "NG31", heroImage: granthamHero },
  { slug: "lincoln", name: "Lincoln", postcode: "LN1" },
  { slug: "sleaford", name: "Sleaford", postcode: "NG34" },
];

/** Canonical public origin — used for canonical links, og:url, JSON-LD and the sitemap. */
export const SITE_URL = "https://www.discover-local.uk";
export const SITE_NAME = "Discover Local";
export const OG_IMAGE_URL = `${SITE_URL}/og-image.jpg`;

/** Public contact email shown on the site and in legal pages. */
export const CONTACT_EMAIL = "hello@granthamlocal.co.uk";

/** TODO (Leigh): add the Discover Local Facebook page URL. Icons only show when set. */
export const FACEBOOK_PAGE_URL = "";
/** Meta Pixel ID. Loads only when set AND the visitor accepts marketing cookies. */
export const FACEBOOK_PIXEL_ID = "";
