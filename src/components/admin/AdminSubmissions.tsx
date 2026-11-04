import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { CATEGORIES, type Category } from "@/types/business";

type Submission = Tables<"listing_submissions">;

const slugify = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const usePendingSubmissionCount = () =>
  useQuery({
    queryKey: ["submissions", "pending-count"],
    queryFn: async () => {
      const { count } = await supabase.from("listing_submissions").select("id", { count: "exact", head: true }).eq("status", "pending");
      return count ?? 0;
    },
  });

const AdminSubmissions = () => {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<"pending" | "all">("pending");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const { data = [], isLoading } = useQuery({
    queryKey: ["submissions", filter],
    queryFn: async () => {
      let q = supabase.from("listing_submissions").select("*").order("created_at", { ascending: false }).limit(200);
      if (filter === "pending") q = q.eq("status", "pending");
      const { data, error } = await q;
      if (error) throw error;
      return data as Submission[];
    },
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["submissions"] });
    qc.invalidateQueries({ queryKey: ["businesses"] });
  };

  const mark = (s: Submission, status: "approved" | "rejected") =>
    supabase.from("listing_submissions").update({ status, admin_notes: notes[s.id] || null, reviewed_at: new Date().toISOString() }).eq("id", s.id);

  const approve = async (s: Submission) => {
    setBusy(s.id);
    try {
      if (s.submission_type === "enquiry") {
        // Plan interest / paid order: nothing to create — approving marks it handled.
      } else if (s.submission_type === "new") {
        const category = (CATEGORIES as string[]).includes(s.category ?? "") ? (s.category as Category) : "Services";
        let slug = slugify(s.business_name);
        const { data: clash } = await supabase.from("businesses").select("id").eq("slug", slug).maybeSingle();
        if (clash) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
        const { data: created, error } = await supabase.from("businesses").insert({
          name: s.business_name,
          slug,
          category: category as never,
          description: s.description || `${s.business_name} — independent ${category.toLowerCase()} business.`,
          address: s.address || s.town,
          town: s.town,
          phone: s.phone,
          website: s.website,
          email: s.email,
          instagram: s.instagram,
          facebook_url: s.facebook,
          image: "",
        }).select("id").single();
        if (error) throw error;
        const { error: oErr } = await supabase.from("business_owners").upsert({
          business_id: created.id, owner_name: s.contact_name, owner_email: s.contact_email, owner_phone: s.contact_phone,
        });
        if (oErr) throw oErr;
      } else {
        if (!s.business_id) throw new Error("Claim has no linked business");
        const { error } = await supabase
          .from("businesses")
          .update({
            verified: true,
            claimed_at: new Date().toISOString(),
          })
          .eq("id", s.business_id);
        if (error) throw error;
        const { error: oErr } = await supabase.from("business_owners").upsert({
          business_id: s.business_id, owner_name: s.contact_name, owner_email: s.contact_email,
          owner_phone: s.contact_phone, claimed_at: new Date().toISOString(), updated_at: new Date().toISOString(),
        });
        if (oErr) throw oErr;
      }
      const { error } = await mark(s, "approved");
      if (error) throw error;
      toast.success(s.submission_type === "enquiry" ? "Enquiry marked as handled" : s.submission_type === "new" ? "Listing created" : "Claim approved — business marked verified");
      refresh();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const reject = async (s: Submission) => {
    setBusy(s.id);
    const { error } = await mark(s, "rejected");
    setBusy(null);
    if (error) return toast.error(error.message);
    toast.success("Submission rejected");
    refresh();
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 md:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">Submissions</h2>
        <div className="flex gap-2">
          <Button size="sm" variant={filter === "pending" ? "default" : "outline"} onClick={() => setFilter("pending")}>Pending</Button>
          <Button size="sm" variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>All</Button>
        </div>
      </div>
      {isLoading ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : data.length === 0 ? (
        <p className="text-muted-foreground">No {filter === "pending" ? "pending " : ""}submissions.</p>
      ) : (
        <ul className="space-y-4">
          {data.map((s) => (
            <li key={s.id} className="rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={s.submission_type === "new" ? "default" : "secondary"}>{s.submission_type === "claim" ? "Claim" : s.submission_type === "enquiry" ? "Plan enquiry / order" : "New listing"}</Badge>
                <span className="font-display text-lg font-semibold">{s.business_name}</span>
                {s.category && <span className="text-sm text-muted-foreground">· {s.category}</span>}
                <Badge variant="outline" className="ml-auto capitalize">{s.status}</Badge>
              </div>
              <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                {[
                  ["Contact", `${s.contact_name}${s.contact_role ? ` (${s.contact_role})` : ""}`],
                  ["Contact email", s.contact_email],
                  ["Contact phone", s.contact_phone],
                  ["Address", s.address],
                  ["Phone", s.phone],
                  ["Website", s.website],
                  ["Business email", s.email],
                  ["Facebook", s.facebook],
                  ["Instagram", s.instagram],
                  ["Requested", s.requested_tier ? `${s.requested_tier}${s.requested_interval ? ` · ${s.requested_interval}` : ""}` : null],
                  ["Submitted", new Date(s.created_at).toLocaleString("en-GB")],
                ].filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="flex gap-2"><dt className="text-muted-foreground">{k}:</dt><dd className="break-all">{v}</dd></div>
                ))}
              </dl>
              {s.description && <p className="mt-2 text-sm">{s.description}</p>}
              {s.proof && <p className="mt-2 rounded-lg bg-secondary p-3 text-sm"><strong>Verification:</strong> {s.proof}</p>}
              {s.admin_notes && s.status !== "pending" && <p className="mt-2 text-sm text-muted-foreground">Notes: {s.admin_notes}</p>}
              {s.status === "pending" && (
                <div className="mt-4 space-y-3">
                  <Textarea placeholder="Admin notes (optional)" rows={2} value={notes[s.id] ?? ""} onChange={(e) => setNotes({ ...notes, [s.id]: e.target.value })} />
                  <div className="flex gap-2">
                    <Button size="sm" disabled={busy === s.id} onClick={() => approve(s)}><Check className="mr-1 h-4 w-4" /> {s.submission_type === "enquiry" ? "Mark handled" : "Approve"}</Button>
                    <Button size="sm" variant="outline" disabled={busy === s.id} onClick={() => reject(s)}><X className="mr-1 h-4 w-4" /> Reject</Button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AdminSubmissions;
