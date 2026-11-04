import { Link } from "react-router-dom";
import { MapPin, Star, ImageOff } from "lucide-react";
import { Business } from "@/types/business";
import { useTown } from "@/contexts/TownContext";
import FavoriteButton from "@/components/FavoriteButton";
import VerifiedBadge from "@/components/VerifiedBadge";
import BlurImage from "@/components/BlurImage";
import { Skeleton } from "@/components/ui/skeleton";
import { effectivePlan } from "@/lib/ranking";
import { PLANS } from "@/lib/stripe-config";
import { getBusinessImage, isPlaceholderImage } from "@/lib/categoryPlaceholders";

interface BusinessCardProps {
  business: Business;
}

const shortAddress = (address: string) => {
  const parts = address.split(",").map((p) => p.trim()).filter(Boolean);
  return parts.slice(0, 2).join(", ");
};

const RatingPill = ({ label, rating, dotClass }: { label: string; rating: number; dotClass: string }) => (
  <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground" aria-label={`${label} rating ${rating.toFixed(1)} out of 5`}>
    <Star className={`h-3.5 w-3.5 ${dotClass}`} />
    {rating.toFixed(1)}
    <span className="text-muted-foreground font-normal">{label}</span>
  </span>
);

const BusinessCard = ({ business }: BusinessCardProps) => {
  const { townSlug } = useTown();
  const usingPlaceholder = isPlaceholderImage(business.image);
  const plan = effectivePlan(business);

  return (
    <Link
      to={`/${townSlug}/business/${business.slug}`}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border ${plan === "spotlight" ? "border-gold/60" : "border-border/70"} bg-card shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.99]`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <BlurImage
          src={getBusinessImage(business.image, business.category)}
          alt={usingPlaceholder ? `${business.name} – stock ${business.category.toLowerCase()} photo` : business.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          containerClassName="h-full w-full"
        />
        {usingPlaceholder && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-medium text-muted-foreground backdrop-blur-sm">
            <ImageOff className="h-3 w-3" aria-hidden="true" /> Stock photo
          </span>
        )}
        <div className="absolute top-3 right-3">
          <FavoriteButton businessId={business.id} />
        </div>
        {plan !== "free" && (
          <span
            className={plan === "spotlight"
              ? "absolute top-3 left-3 rounded-full bg-gold px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground shadow-sm"
              : "absolute top-3 left-3 rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary backdrop-blur-sm"}
          >
            {PLANS[plan].name}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4 md:p-5">
        <div className="flex items-center gap-2">
          <span className="eyebrow text-[10.5px]">{business.category}</span>
          {business.verified && <VerifiedBadge />}
        </div>
        <h3 className="font-display text-lg md:text-xl font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
          {business.name}
        </h3>
        {business.address && (
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
            <span className="truncate">{shortAddress(business.address)}</span>
          </p>
        )}
        {(business.googleRating || business.tripadvisorRating) && (
          <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-2">
            {business.googleRating ? (
              <RatingPill label="Google" rating={business.googleRating} dotClass="fill-brand-google-star text-brand-google-star" />
            ) : null}
            {business.tripadvisorRating ? (
              <RatingPill label="Tripadvisor" rating={business.tripadvisorRating} dotClass="fill-brand-tripadvisor text-brand-tripadvisor" />
            ) : null}
          </div>
        )}
      </div>
    </Link>
  );
};

export const BusinessCardSkeleton = () => (
  <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
    <Skeleton className="aspect-[4/3] w-full rounded-none" />
    <div className="space-y-2.5 p-5">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  </div>
);

export const BusinessGridSkeleton = ({ count = 6 }: { count?: number }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <BusinessCardSkeleton key={i} />
    ))}
  </>
);

export default BusinessCard;
