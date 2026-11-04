import { useState } from "react";
import { Link } from "react-router-dom";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useTown } from "@/contexts/TownContext";
import { cn } from "@/lib/utils";

const emailSchema = z.string().trim().toLowerCase().email().max(255);

const NewsletterSignup = ({ variant = "light", className }: { variant?: "light" | "dark"; className?: string }) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [hp, setHp] = useState("");
  const { townSlug } = useTown();
  const dark = variant === "dark";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hp) return;
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      toast.error("Please enter a valid email address");
      return;
    }
    setLoading(true);
    const { error } = await supabase.from("newsletter_subscribers").insert({ email: parsed.data });
    setLoading(false);
    if (error) {
      if (error.code === "23505") toast.info("You're already subscribed — thank you!");
      else toast.error("Something went wrong. Please try again.");
      return;
    }
    toast.success("You're subscribed. Welcome!");
    setEmail("");
  };

  return (
    <form onSubmit={submit} className={cn("w-full", className)} noValidate>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor={`nl-${variant}`} className="sr-only">Email address</label>
        <Input
          id={`nl-${variant}`}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-12 flex-1 rounded-full bg-card px-5 text-foreground"
          maxLength={255}
        />
        <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} className="hidden" />
        <Button type="submit" disabled={loading} variant={dark ? "secondary" : "default"} className="h-12 rounded-full px-6">
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Subscribe
        </Button>
      </div>
      <p className={cn("mt-3 text-xs", dark ? "text-primary-foreground/75" : "text-muted-foreground")}>
        Occasional emails about new local businesses. Unsubscribe any time. See our{" "}
        <Link to={`/${townSlug}/privacy`} className="underline">privacy policy</Link>.
      </p>
    </form>
  );
};

export default NewsletterSignup;
