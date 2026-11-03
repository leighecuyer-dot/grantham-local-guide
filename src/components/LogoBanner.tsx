import { useTown } from "@/contexts/TownContext";
import { DEFAULT_HERO_IMAGE } from "@/config/site";

interface LogoBannerProps {
  showTagline?: boolean;
}

/** Slim photographic band used at the top of inner pages. */
const LogoBanner = ({ showTagline = false }: LogoBannerProps) => {
  const { town } = useTown();
  const image = town.heroImage ?? DEFAULT_HERO_IMAGE;

  return (
    <section className="relative h-24 md:h-32 w-full overflow-hidden" aria-hidden={!showTagline}>
      <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" loading="eager" />
      <div className="absolute inset-0 bg-hero-overlay" />
      <div className="container relative z-10 flex h-full items-end pb-4">
        <p className="eyebrow text-primary-foreground/90">Discover Local · {town.name}</p>
      </div>
    </section>
  );
};

export default LogoBanner;
