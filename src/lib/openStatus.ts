import type { OpeningHours } from "@/types/business";

const DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

/** Current weekday key and minutes-since-midnight in Europe/London. */
export const londonNow = (date: Date = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = get("weekday").toLowerCase() as (typeof DAY_KEYS)[number];
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
};

const toMinutes = (raw: string): number | null => {
  const m = raw.trim().toLowerCase().match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?$/);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (m[3] === "pm" && h < 12) h += 12;
  if (m[3] === "am" && h === 12) h = 0;
  return h * 60 + min;
};

/** Parses "09:00 - 17:00, 18:00-22:00" into minute ranges. Returns null when unparseable. */
export const parseRanges = (value?: string): Array<[number, number]> | null => {
  if (!value) return [];
  const v = value.trim().toLowerCase();
  if (!v || v === "closed") return [];
  if (v.includes("24 hours") || v === "open 24 hours") return [[0, 1440]];
  const ranges: Array<[number, number]> = [];
  for (const chunk of v.split(/[,;]/)) {
    const [a, b] = chunk.split(/\s*[-–—]\s*|\s+to\s+/);
    if (!a || !b) return null;
    const start = toMinutes(a);
    let end = toMinutes(b);
    if (start === null || end === null) return null;
    if (end <= start) end += 1440; // past midnight
    ranges.push([start, end]);
  }
  return ranges;
};

export type OpenStatus = "open" | "closed" | "unknown";

export const getOpenStatus = (hours: OpeningHours | undefined, date: Date = new Date()): OpenStatus => {
  if (!hours || Object.values(hours).every((v) => !v)) return "unknown";
  const { day, minutes } = londonNow(date);
  const today = parseRanges(hours[day as keyof OpeningHours]);
  const yIdx = (DAY_KEYS.indexOf(day) + 6) % 7;
  const yesterday = parseRanges(hours[DAY_KEYS[yIdx] as keyof OpeningHours]);
  if (today === null) return "unknown";
  if (today.some(([s, e]) => minutes >= s && minutes < e)) return "open";
  if (yesterday && yesterday.some(([, e]) => e > 1440 && minutes < e - 1440)) return "open";
  return "closed";
};
