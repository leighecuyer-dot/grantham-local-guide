import { useEffect, useState } from "react";

export interface ConsentChoice {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  /** ISO timestamp the choice was made. */
  decidedAt: string;
  /** Version of the cookie notice the visitor saw. */
  version: number;
}

export const CONSENT_VERSION = 1;
const KEY = "dl-cookie-consent";
const EVENT = "dl-consent-change";

export const readConsent = (): ConsentChoice | null => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as ConsentChoice;
    return c.version === CONSENT_VERSION ? c : null;
  } catch {
    return null;
  }
};

export const saveConsent = (choice: { analytics: boolean; marketing: boolean }) => {
  const value: ConsentChoice = { necessary: true, ...choice, decidedAt: new Date().toISOString(), version: CONSENT_VERSION };
  localStorage.setItem(KEY, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(EVENT));
};

export const openCookieSettings = () => window.dispatchEvent(new CustomEvent("dl-open-cookie-settings"));

/** Current consent; updates live (including across tabs). null = not decided yet. */
export const useConsent = () => {
  const [consent, setConsent] = useState<ConsentChoice | null>(() => (typeof window === "undefined" ? null : readConsent()));
  useEffect(() => {
    const update = () => setConsent(readConsent());
    window.addEventListener(EVENT, update);
    const onStorage = (e: StorageEvent) => e.key === KEY && update();
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(EVENT, update);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return consent;
};
