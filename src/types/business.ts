export type Category =
  | "Café"
  | "Restaurant"
  | "Pubs & Bars"
  | "Barbers"
  | "Hairdressers"
  | "Beauty"
  | "Retail"
  | "Trades"
  | "Kids Activities"
  | "Services"
  | "Gyms & Fitness"
  | "Sport Clubs"
  | "IT & Technology"
  | "Hotels & Accommodation"
  | "Health & Wellbeing"
  | "Pets"
  | "Weddings & Events"
  | "Garages"
  | "Cleaning"
  | "Professional Services"
  | "Dentists & Opticians"
  | "Takeaways";

export type BusinessTag = "Independent" | "Family-run" | "Local favourite" | "Hidden gem" | "Award-winning" | "Eco-friendly";

export const BUSINESS_TAGS: BusinessTag[] = [
  "Independent",
  "Family-run",
  "Local favourite",
  "Hidden gem",
  "Award-winning",
  "Eco-friendly",
];

export interface OpeningHours {
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
}

export interface Business {
  id: string;
  slug: string;
  name: string;
  category: Category;
  description: string;
  address: string;
  website?: string;
  phone?: string;
  instagram?: string;
  email?: string;
  image: string;
  featured: boolean;
  tripadvisorRating?: number;
  tripadvisorUrl?: string;
  googleRating?: number;
  googleReviewsUrl?: string;
  tags?: BusinessTag[];
  views?: number;
  createdAt?: string;
  openingHours?: OpeningHours;
  verified?: boolean;
  town?: string;
  googlePlaceId?: string;
  googleMapsUrl?: string;
  reviewCount?: number;
  googleReviews?: GoogleReview[];
  googlePhotoUrl?: string;
  googleLastSyncedAt?: string;
  logoUrl?: string;
  facebookUrl?: string;
  tiktokUrl?: string;
  latitude?: number;
  longitude?: number;
  gallery?: string[];
  offers?: string;
  plan?: "free" | "local" | "spotlight";
  planInterval?: "month" | "year";
  planStatus?: string;
  isFoundingMember?: boolean;
  planCurrentPeriodEnd?: string;
  planOverride?: boolean;
}

export interface GoogleReview {
  author: string;
  rating: number;
  text: string;
  relative_time?: string;
  author_url?: string;
}

export const CATEGORIES: Category[] = [
  "Café",
  "Restaurant",
  "Pubs & Bars",
  "Barbers",
  "Hairdressers",
  "Beauty",
  "Retail",
  "Trades",
  "Kids Activities",
  "Services",
  "Gyms & Fitness",
  "Sport Clubs",
  "IT & Technology",
  "Hotels & Accommodation",
  "Health & Wellbeing",
  "Pets",
  "Weddings & Events",
  "Garages",
  "Cleaning",
  "Professional Services",
  "Dentists & Opticians",
  "Takeaways",
];

export const getCategorySlug = (category: Category): string => {
  return category.toLowerCase().replace(/\s+/g, "-").replace(/&/g, "and");
};

export const getCategoryFromSlug = (slug: string): Category | undefined => {
  return CATEGORIES.find((cat) => getCategorySlug(cat) === slug);
};

export const getCategoryIcon = (category: Category): string => {
  const icons: Record<Category, string> = {
    "Pets": "🐾",
    "Weddings & Events": "💍",
    "Garages": "🚗",
    "Cleaning": "🧽",
    "Professional Services": "⚖️",
    "Dentists & Opticians": "🦷",
    "Takeaways": "🍕",
    "Café": "☕",
    "Restaurant": "🍽️",
    "Pubs & Bars": "🍺",
    "Barbers": "✂️",
    "Hairdressers": "💇",
    "Beauty": "💅",
    "Retail": "🛍️",
    "Trades": "🔧",
    "Kids Activities": "🎨",
    "Services": "📋",
    "Gyms & Fitness": "💪",
    "Sport Clubs": "⚽",
    "IT & Technology": "💻",
    "Hotels & Accommodation": "🏨",
    "Health & Wellbeing": "🧘",
  };
  return icons[category];
};
