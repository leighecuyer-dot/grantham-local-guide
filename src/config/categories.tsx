import {
  Coffee, Utensils, Scissors, Sparkles, ShoppingBag, Wrench, Baby, Briefcase, Dumbbell, Trophy,
  Monitor, Hotel, Heart, Beer, PawPrint, PartyPopper, Car, SprayCan, Scale, Smile, Pizza,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "@/types/business";

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  "Café": Coffee,
  "Restaurant": Utensils,
  "Takeaways": Pizza,
  "Pubs & Bars": Beer,
  "Barbers": Scissors,
  "Hairdressers": Scissors,
  "Beauty": Sparkles,
  "Retail": ShoppingBag,
  "Trades": Wrench,
  "Garages": Car,
  "Cleaning": SprayCan,
  "Kids Activities": Baby,
  "Pets": PawPrint,
  "Weddings & Events": PartyPopper,
  "Services": Briefcase,
  "Professional Services": Scale,
  "Gyms & Fitness": Dumbbell,
  "Sport Clubs": Trophy,
  "IT & Technology": Monitor,
  "Hotels & Accommodation": Hotel,
  "Health & Wellbeing": Heart,
  "Dentists & Opticians": Smile,
};

export const makeCategoryIcons = (className: string) =>
  Object.fromEntries(
    Object.entries(CATEGORY_ICONS).map(([k, Icon]) => [k, <Icon key={k} className={className} />])
  ) as Record<Category, React.ReactNode>;

export const CATEGORY_DESCRIPTIONS: Record<Category, string> = {
  "Café": "Coffee shops, tea rooms and cosy cafés",
  "Restaurant": "Local restaurants for every occasion",
  "Takeaways": "Local takeaways and food to go",
  "Pubs & Bars": "Pubs, bars and places to unwind",
  "Barbers": "Barber shops and men's grooming",
  "Hairdressers": "Hair salons and stylists",
  "Beauty": "Salons, spas and beauty treatments",
  "Retail": "Independent shops, boutiques and local stores",
  "Trades": "Local tradespeople and contractors",
  "Garages": "MOTs, servicing and vehicle repairs",
  "Cleaning": "Home, office and specialist cleaning",
  "Kids Activities": "Activities and venues for children",
  "Pets": "Groomers, pet shops, vets and dog walkers",
  "Weddings & Events": "Venues, planners, florists and event services",
  "Services": "Everyday services for home and business",
  "Professional Services": "Accountants, solicitors and business advisers",
  "Gyms & Fitness": "Gyms, fitness studios and classes",
  "Sport Clubs": "Local sports clubs and teams",
  "IT & Technology": "IT support, web and tech services",
  "Hotels & Accommodation": "Hotels, B&Bs and guest houses",
  "Health & Wellbeing": "Therapists, clinics and wellbeing services",
  "Dentists & Opticians": "Dental practices and opticians",
};
