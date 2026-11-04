import type { Business } from "@/types/business";
import { SPOTLIGHT_PER_CATEGORY, type PlanTier } from "@/lib/stripe-config";

const PLAN_RANK: Record<PlanTier, number> = { spotlight: 0, local: 1, free: 2 };

export const planOf = (b: Pick<Business, "plan">): PlanTier => b.plan ?? "free";

/** Paid plans are active unless Stripe has cancelled them or payment has failed. */
export const isPaidActive = (b: Pick<Business, "plan" | "planStatus">) =>
  planOf(b) !== "free" && !["canceled", "unpaid", "incomplete_expired"].includes(b.planStatus ?? "");

export const effectivePlan = (b: Pick<Business, "plan" | "planStatus">): PlanTier => (isPaidActive(b) ? planOf(b) : "free");

/** Local/Spotlight-only display features (gallery >1 photo, offers, enquiry button, Google reviews block). */
export const hasPaidFeatures = (b: Pick<Business, "plan" | "planStatus">) => effectivePlan(b) !== "free";

const bestRating = (b: Business) => Math.max(b.googleRating ?? 0, b.tripadvisorRating ?? 0);

/** Within a plan group: real rating first (highest), then name. */
const withinGroup = (a: Business, b: Business) => bestRating(b) - bestRating(a) || a.name.localeCompare(b.name);

/** Day number in UTC — used so rotations change once a day and are the same for every visitor. */
export const dayIndex = (now: Date = new Date()) => Math.floor(now.getTime() / 86_400_000);

/** Fair daily rotation: shift a stable (id-sorted) list by the day number. */
export function rotateByDay<T extends { id: string }>(items: T[], now: Date = new Date()): T[] {
  if (items.length <= 1) return items;
  const sorted = [...items].sort((a, b) => a.id.localeCompare(b.id));
  const offset = dayIndex(now) % sorted.length;
  return [...sorted.slice(offset), ...sorted.slice(0, offset)];
}

/**
 * Category/search ordering: up to SPOTLIGHT_PER_CATEGORY Spotlight businesses first (rotated daily when there
 * are more), then Local (including Spotlight overflow), then Free.
 */
export function rankBusinesses(list: Business[], now: Date = new Date()): Business[] {
  const spotlight = rotateByDay(list.filter((b) => effectivePlan(b) === "spotlight"), now);
  const top = spotlight.slice(0, SPOTLIGHT_PER_CATEGORY);
  const overflow = spotlight.slice(SPOTLIGHT_PER_CATEGORY);
  const local = [...list.filter((b) => effectivePlan(b) === "local"), ...overflow].sort(withinGroup);
  const free = list.filter((b) => effectivePlan(b) === "free").sort(withinGroup);
  return [...top, ...local, ...free];
}

/** Search across categories: same plan-group order, each group sorted by rating then name. */
export function rankSearchResults(list: Business[]): Business[] {
  return [...list].sort((a, b) => PLAN_RANK[effectivePlan(a)] - PLAN_RANK[effectivePlan(b)] || withinGroup(a, b));
}

/** Home "Spotlight" section: all active Spotlight businesses, rotated daily. */
export const spotlightRotation = (list: Business[], now: Date = new Date()) =>
  rotateByDay(list.filter((b) => effectivePlan(b) === "spotlight"), now);
