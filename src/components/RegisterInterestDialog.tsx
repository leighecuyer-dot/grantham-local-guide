import { useState } from "react";
import { z } from "zod";
import { CheckCircle, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const schema = z.object({
  contact_name: z.string().trim().min(1, "Your name is required").max(120),
  contact_email: z.string().trim().email("Enter a valid email").max(255),
  business_name: z.string().trim().min(1, "Business name is required").max(150),
  contact_phone: z.string().trim().max(30).optional(),
});

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** e.g. "Local (monthly)" */
  label: string;
  tier: string;
  interval: "month" | "year" | "one_off";
  town: string;
  businessId?: string | null;
  businessName?: string | null;
}

/** Shown instead of checkout while a tier's Stripe price is still a TODO placeholder. */
const RegisterInterestDialog = ({ open, onOpenChange, label, tier, interval, town, businessId, businessName }: Props) => {
  const [form, setForm] = useState({ contact_name: "", contact_email: "", business_name: businessName ?? "", contact_phone: "", hp: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.hp) { setDone(true); return; }
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0] as string, i.message])));
      return;
    }
    setErrors({});
    setSending(true);
    const { error } = await supabase.from("listing_submissions").insert({
      submission_type: "enquiry",
      business_id: businessId ?? null,
      business_name: parsed.data.business_name,
      contact_name: parsed.data.contact_name,
      contact_email: parsed.data.contact_email.toLowerCase(),
      contact_phone: parsed.data.contact_phone || null,
      requested_tier: tier,
      requested_interval: interval,
      proof: `Registered interest in ${label}`,
      town,
    });
    setSending(false);
    if (error) {
      toast.error(error.message.includes("Too many") ? "You've sent a few already — please try again later." : "Something went wrong. Please try again.");
      return;
    }
    setDone(true);
  };

  const field = (key: keyof typeof form, text: string, type = "text") => (
    <div className="space-y-1.5">
      <Label htmlFor={`ri-${key}`}>{text}</Label>
      <Input id={`ri-${key}`} type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
      {errors[key] && <p className="text-sm text-destructive">{errors[key]}</p>}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) setDone(false); }}>
      <DialogContent className="sm:max-w-md rounded-3xl">
        {done ? (
          <div className="py-6 text-center">
            <CheckCircle className="mx-auto mb-4 h-10 w-10 text-primary" />
            <DialogTitle className="text-2xl mb-2">Thanks — you're on the list</DialogTitle>
            <DialogDescription>We'll be in touch about {label} as soon as it opens. No payment has been taken.</DialogDescription>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl">Register interest</DialogTitle>
              <DialogDescription>{label} opens for sign-up soon. Leave your details and we'll contact you first — no payment now.</DialogDescription>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4" noValidate>
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <input tabIndex={-1} autoComplete="off" value={form.hp} onChange={(e) => setForm({ ...form, hp: e.target.value })} />
              </div>
              {field("business_name", "Business name")}
              {field("contact_name", "Your name")}
              {field("contact_email", "Email", "email")}
              {field("contact_phone", "Phone (optional)", "tel")}
              <Button type="submit" className="w-full rounded-full h-11" disabled={sending}>
                {sending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Register interest
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default RegisterInterestDialog;
