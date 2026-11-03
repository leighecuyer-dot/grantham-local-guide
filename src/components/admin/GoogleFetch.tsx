import { useState } from "react";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { Loader2, MapPinned } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import type { Business } from "@/types/business";

export const fetchGooglePlace = async (businessId: string, placeId?: string) => {
  const { data, error } = await supabase.functions.invoke("fetch-google-place", {
    body: { business_id: businessId, ...(placeId ? { place_id: placeId } : {}) },
  });
  if (error) {
    let msg = error.message;
    if (error instanceof FunctionsHttpError) {
      try {
        const body = await error.context.json();
        msg = body?.error ?? msg;
      } catch { /* keep message */ }
    }
    throw new Error(msg);
  }
  return data as { success: boolean; name?: string; rating?: number | null; reviews?: number };
};

export const GoogleFetchButton = ({ business, onDone }: { business: Business; onDone: () => void }) => {
  const [loading, setLoading] = useState(false);
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={loading}
      aria-label={`Fetch ${business.name} from Google`}
      title="Fetch from Google"
      onClick={async () => {
        setLoading(true);
        try {
          const r = await fetchGooglePlace(business.id, business.googlePlaceId);
          toast.success(`Updated ${business.name} from Google${r.rating ? ` (${r.rating}★)` : ""}`);
          onDone();
        } catch (e) {
          toast.error(`${business.name}: ${(e as Error).message}`);
        } finally {
          setLoading(false);
        }
      }}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPinned className="w-4 h-4" />}
    </Button>
  );
};

export const GoogleFetchAll = ({ businesses, onComplete }: { businesses: Business[]; onComplete: () => void }) => {
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(0);
  const [results, setResults] = useState<{ name: string; ok: boolean; msg: string }[]>([]);

  const run = async () => {
    setRunning(true);
    setDone(0);
    setResults([]);
    for (const b of businesses) {
      try {
        const r = await fetchGooglePlace(b.id, b.googlePlaceId);
        setResults((p) => [...p, { name: b.name, ok: true, msg: r.rating ? `${r.rating}★, ${r.reviews ?? 0} reviews` : "updated" }]);
      } catch (e) {
        const msg = (e as Error).message;
        setResults((p) => [...p, { name: b.name, ok: false, msg }]);
        if (msg.includes("GOOGLE_PLACES_API_KEY")) {
          toast.error("GOOGLE_PLACES_API_KEY not configured — stopping.");
          break;
        }
      }
      setDone((d) => d + 1);
    }
    setRunning(false);
    onComplete();
  };

  const ok = results.filter((r) => r.ok).length;
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Looks up each of the {businesses.length} businesses on Google and saves rating, reviews, hours, map location and photo.
        Existing phone and website values are kept.
      </p>
      {(running || results.length > 0) && (
        <div className="space-y-2">
          <Progress value={(done / Math.max(businesses.length, 1)) * 100} />
          <p className="text-sm">{done} / {businesses.length} processed · {ok} updated · {results.length - ok} failed</p>
        </div>
      )}
      <Button onClick={run} disabled={running || businesses.length === 0} className="w-full">
        {running ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Fetching…</> : "Fetch all from Google"}
      </Button>
      {results.length > 0 && (
        <ul className="max-h-64 overflow-y-auto text-sm space-y-1">
          {results.map((r, i) => (
            <li key={i} className={r.ok ? "text-foreground" : "text-destructive"}>
              {r.ok ? "✓" : "✗"} {r.name} — {r.msg}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
