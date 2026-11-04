ALTER TABLE public.businesses
  ADD COLUMN IF NOT EXISTS plan text NOT NULL DEFAULT 'free',
  ADD COLUMN IF NOT EXISTS plan_interval text,
  ADD COLUMN IF NOT EXISTS plan_status text,
  ADD COLUMN IF NOT EXISTS is_founding_member boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS plan_current_period_end timestamptz,
  ADD COLUMN IF NOT EXISTS plan_override boolean NOT NULL DEFAULT false;

ALTER TABLE public.businesses ADD CONSTRAINT businesses_plan_check CHECK (plan IN ('free','local','spotlight'));
ALTER TABLE public.businesses ADD CONSTRAINT businesses_plan_interval_check CHECK (plan_interval IS NULL OR plan_interval IN ('month','year'));

-- Private billing data (Stripe IDs, billing email). Kept off the publicly readable businesses table.
CREATE TABLE public.business_billing (
  business_id uuid PRIMARY KEY REFERENCES public.businesses(id) ON DELETE CASCADE,
  stripe_customer_id text,
  stripe_subscription_id text,
  billing_email text,
  last_checkout_session_id text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX business_billing_subscription_idx ON public.business_billing (stripe_subscription_id);
CREATE INDEX business_billing_customer_idx ON public.business_billing (stripe_customer_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.business_billing TO authenticated;
GRANT ALL ON public.business_billing TO service_role;
ALTER TABLE public.business_billing ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage billing" ON public.business_billing FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Allow "Register interest" enquiries for not-yet-live plans
ALTER TABLE public.listing_submissions DROP CONSTRAINT IF EXISTS listing_submissions_submission_type_check;
ALTER TABLE public.listing_submissions ADD CONSTRAINT listing_submissions_submission_type_check
  CHECK (submission_type IN ('new','claim','enquiry'));
ALTER TABLE public.listing_submissions
  ADD COLUMN IF NOT EXISTS requested_tier text CHECK (requested_tier IS NULL OR char_length(requested_tier) <= 40),
  ADD COLUMN IF NOT EXISTS requested_interval text CHECK (requested_interval IS NULL OR requested_interval IN ('month','year','one_off'));

-- Public founding-member count (no other data exposed)
CREATE OR REPLACE FUNCTION public.founding_member_count()
RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT count(*)::int FROM public.businesses WHERE is_founding_member = true
$$;
GRANT EXECUTE ON FUNCTION public.founding_member_count() TO anon, authenticated, service_role;