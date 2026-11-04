import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { CATEGORIES } from "@/types/business";
import { supabase } from "@/integrations/supabase/client";
import { useTown } from "@/contexts/TownContext";
import { toast } from "sonner";

const optUrl = z.string().trim().max(300).url("Please enter a full link starting with https://").optional().or(z.literal(""));
const optText = (n: number) => z.string().trim().max(n).optional().or(z.literal(""));

const schema = z.object({
  business_name: z.string().trim().min(1, "Business name is required").max(150),
  category: z.string().max(60).optional().or(z.literal("")),
  description: optText(2000),
  address: optText(300),
  phone: optText(30),
  website: optUrl,
  email: z.string().trim().max(255).email("Enter a valid email").optional().or(z.literal("")),
  facebook: optText(300),
  instagram: optText(300),
  contact_name: z.string().trim().min(1, "Your name is required").max(120),
  contact_email: z.string().trim().email("Enter a valid email").max(255),
  contact_phone: optText(30),
  contact_role: optText(80),
  proof: optText(1000),
  website_url_confirm: z.string().max(0).optional(), // honeypot
});

type FormData = z.infer<typeof schema>;

interface ListingFormProps {
  mode: "new" | "claim";
  businessId?: string;
  defaults?: Partial<FormData>;
}

const ListingForm = ({ mode, businessId, defaults }: ListingFormProps) => {
  const { townSlug } = useTown();
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [startedAt] = useState(() => Date.now());

  const form = useForm<FormData>({
    resolver: zodResolver(schema.refine((d) => mode === "new" ? !!d.category : true, { path: ["category"], message: "Please choose a category" })
      .refine((d) => mode === "claim" ? !!d.contact_role && !!d.proof : true, { path: ["proof"], message: "Tell us how we can verify you" })),
    defaultValues: {
      business_name: "", category: "", description: "", address: "", phone: "", website: "", email: "",
      facebook: "", instagram: "", contact_name: "", contact_email: "", contact_phone: "", contact_role: "", proof: "",
      website_url_confirm: "", ...defaults,
    },
  });

  const onSubmit = async (d: FormData) => {
    // Bots: filled honeypot or submitted implausibly fast — pretend success.
    if (d.website_url_confirm || Date.now() - startedAt < 3000) { setDone(true); return; }
    setSending(true);
    const clean = (v?: string) => (v && v.trim() ? v.trim() : null);
    const { error } = await supabase.from("listing_submissions").insert({
      submission_type: mode,
      business_id: businessId ?? null,
      business_name: d.business_name.trim(),
      category: clean(d.category),
      description: clean(d.description),
      address: clean(d.address),
      phone: clean(d.phone),
      website: clean(d.website),
      email: clean(d.email),
      facebook: clean(d.facebook),
      instagram: clean(d.instagram),
      contact_name: d.contact_name.trim(),
      contact_email: d.contact_email.trim().toLowerCase(),
      contact_phone: clean(d.contact_phone),
      contact_role: clean(d.contact_role),
      proof: clean(d.proof),
      town: townSlug,
    });
    setSending(false);
    if (error) {
      toast.error(error.message.includes("Too many") ? "You've sent a few already — please try again later." : "Something went wrong. Please try again.");
      return;
    }
    setDone(true);
  };

  if (done) {
    return (
      <div className="rounded-3xl border border-border/70 bg-card p-8 text-center">
        <CheckCircle className="mx-auto mb-4 h-10 w-10 text-primary" />
        <h2 className="text-2xl mb-2">Thank you</h2>
        <p className="text-muted-foreground mb-6">
          {mode === "claim" ? "We'll check your details and be in touch to confirm your claim." : "We'll review your listing and email you when it's live."}
        </p>
        <Button asChild variant="outline" className="rounded-full"><Link to={`/${townSlug}`}>Back to the guide</Link></Button>
      </div>
    );
  }

  const field = (name: keyof FormData, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <FormField control={form.control} name={name} render={({ field: f }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl><Input {...f} {...props} /></FormControl>
        <FormMessage />
      </FormItem>
    )} />
  );

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 rounded-3xl border border-border/70 bg-card p-5 md:p-8" noValidate>
        {/* Honeypot: hidden from people, tempting to bots */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>Leave this empty<input tabIndex={-1} autoComplete="off" {...form.register("website_url_confirm")} /></label>
        </div>

        <fieldset className="space-y-4">
          <legend className="font-display text-xl mb-2">The business</legend>
          {field("business_name", "Business name *", { readOnly: mode === "claim" })}
          {mode === "new" && (
            <FormField control={form.control} name="category" render={({ field: f }) => (
              <FormItem>
                <FormLabel>Category *</FormLabel>
                <Select onValueChange={f.onChange} value={f.value}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Choose a category" /></SelectTrigger></FormControl>
                  <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
          )}
          {mode === "new" && (
            <FormField control={form.control} name="description" render={({ field: f }) => (
              <FormItem>
                <FormLabel>Short description</FormLabel>
                <FormControl><Textarea rows={4} {...f} placeholder="What you do and what makes you special" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {field("address", "Address")}
            {field("phone", "Business phone", { type: "tel" })}
            {field("website", "Website", { type: "url", placeholder: "https://" })}
            {field("email", "Business email", { type: "email" })}
            {field("facebook", "Facebook page")}
            {field("instagram", "Instagram")}
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="font-display text-xl mb-2">{mode === "claim" ? "About you" : "Your contact details"}</legend>
          <p className="text-sm text-muted-foreground -mt-2">Private — only used to contact you about this listing.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {field("contact_name", "Your name *")}
            {field("contact_email", "Your email *", { type: "email" })}
            {field("contact_phone", "Your phone", { type: "tel" })}
            {mode === "claim" && field("contact_role", "Your role *", { placeholder: "e.g. Owner, Manager" })}
          </div>
          {mode === "claim" && (
            <FormField control={form.control} name="proof" render={({ field: f }) => (
              <FormItem>
                <FormLabel>How can we verify you? *</FormLabel>
                <FormControl><Textarea rows={3} {...f} placeholder="e.g. I can reply from the business email shown on our website, or take a call on the business phone." /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          )}
        </fieldset>

        <p className="text-xs text-muted-foreground">
          By submitting you agree we can contact you about this listing. See our <Link to={`/${townSlug}/privacy`} className="underline">privacy policy</Link>.
        </p>
        <Button type="submit" disabled={sending} className="w-full sm:w-auto rounded-full h-12 px-8">
          {sending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {mode === "claim" ? "Submit claim" : "Submit listing"}
        </Button>
      </form>
    </Form>
  );
};

export default ListingForm;
