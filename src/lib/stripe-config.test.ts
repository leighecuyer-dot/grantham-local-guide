import { describe, it, expect } from "bun:test";
import * as cfg from "./stripe-config";
import * as server from "../../supabase/functions/_shared/stripe-catalog";
import { rankBusinesses } from "./ranking";
import type { Business } from "../types/business";

describe("pricing rules", () => {
  it("Local is £9/month or £90/year", () => expect(cfg.PLANS.local.price).toEqual({ month: 9, year: 90 }));
  it("Spotlight is £24/month or £240/year", () => expect(cfg.PLANS.spotlight.price).toEqual({ month: 24, year: 240 }));
  it("Founding: Local £5/£50, Spotlight £15/£150", () => {
    expect(cfg.PLANS.local.foundingPrice).toEqual({ month: 5, year: 50 });
    expect(cfg.PLANS.spotlight.foundingPrice).toEqual({ month: 15, year: 150 });
  });
  it("Website builds £299 / £599 / £999; bundle £99 + £29/month, 12-month minimum", () => {
    expect(cfg.WEBSITE_PACKAGES.map((p) => p.price)).toEqual([299, 599, 999]);
    expect(cfg.SITE_SPOTLIGHT_BUNDLE.setupFee).toBe(99);
    expect(cfg.SITE_SPOTLIGHT_BUNDLE.monthly).toBe(29);
    expect(cfg.SITE_SPOTLIGHT_BUNDLE.minimumTermMonths).toBe(12);
  });
  it("founding closes at 25 members", () => {
    expect(cfg.isFoundingOpen(24, new Date("2026-12-01"))).toBe(true);
    expect(cfg.isFoundingOpen(25, new Date("2026-12-01"))).toBe(false);
  });
  it("founding closes after 31 Jan 2027", () => {
    expect(cfg.isFoundingOpen(0, new Date("2027-01-31T23:00:00Z"))).toBe(true);
    expect(cfg.isFoundingOpen(0, new Date("2027-02-01T00:00:01Z"))).toBe(false);
  });
  it("TODO price IDs are not purchasable (Register interest)", () => {
    expect(cfg.isPurchasable("local", "month", false)).toBe(false);
  });
  it("trial is off by default and 14 days", () => {
    expect(cfg.TRIAL_ENABLED).toBe(false);
    expect(cfg.TRIAL_DAYS).toBe(14);
  });
  it("monthly views/clicks email is hidden while ANALYTICS_ENABLED is false", () => {
    expect(cfg.visibleFeatures("local").some((f) => /views & clicks/i.test(f.label))).toBe(cfg.ANALYTICS_ENABLED);
  });
  it("no 'AI profile rewrite' anywhere", () => {
    const all = Object.values(cfg.PLANS).flatMap((p) => p.features.map((f) => f.label)).join(" ");
    expect(all).not.toMatch(/rewrite/i);
  });
});

describe("server catalogue mirrors stripe-config", () => {
  it("same price IDs, limits and trial", () => {
    expect(server.PRICE_IDS).toEqual(cfg.PRICE_IDS);
    expect(server.FOUNDING_LIMIT).toBe(cfg.FOUNDING_LIMIT);
    expect(server.FOUNDING_DEADLINE).toBe(cfg.FOUNDING_DEADLINE);
    expect(server.TRIAL_ENABLED).toBe(cfg.TRIAL_ENABLED);
    expect(server.TRIAL_DAYS).toBe(cfg.TRIAL_DAYS);
  });
  it("server picks founding price only while founding is open", () => {
    expect(server.resolveCheckout("local", "month", true).priceIds).toEqual([cfg.PRICE_IDS.local_founding.month]);
    expect(server.resolveCheckout("spotlight", "year", false).priceIds).toEqual([cfg.PRICE_IDS.spotlight.year]);
    expect(server.resolveCheckout("site_starter", "month", true).mode).toBe("payment");
    expect(server.resolveCheckout("site_spotlight_bundle", "year", true).priceIds).toEqual([cfg.PRICE_IDS.bundle_setup, cfg.PRICE_IDS.bundle_monthly]);
  });
});

const b = (id: string, plan: Business["plan"], name = id): Business =>
  ({ id, name, slug: id, category: "Café", description: "", address: "", image: "", featured: false, plan }) as Business;

describe("placement", () => {
  it("max 3 Spotlight first, then Local, then Free", () => {
    const list = [b("f1", "free"), b("l1", "local"), b("s1", "spotlight"), b("s2", "spotlight"), b("s3", "spotlight"), b("s4", "spotlight")];
    const ranked = rankBusinesses(list, new Date("2026-11-04"));
    expect(ranked.slice(0, 3).every((x) => x.plan === "spotlight")).toBe(true);
    expect(ranked[ranked.length - 1].id).toBe("f1");
  });
  it("Spotlight top spots rotate between days", () => {
    const list = ["s1", "s2", "s3", "s4"].map((id) => b(id, "spotlight"));
    const day1 = rankBusinesses(list, new Date("2026-11-04")).slice(0, 3).map((x) => x.id);
    const day2 = rankBusinesses(list, new Date("2026-11-05")).slice(0, 3).map((x) => x.id);
    expect(day1).not.toEqual(day2);
  });
});
