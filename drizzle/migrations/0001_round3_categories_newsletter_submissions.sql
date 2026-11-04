ALTER TYPE public.business_category ADD VALUE IF NOT EXISTS 'Pets';
ALTER TYPE public.business_category ADD VALUE IF NOT EXISTS 'Weddings & Events';
ALTER TYPE public.business_category ADD VALUE IF NOT EXISTS 'Garages';
ALTER TYPE public.business_category ADD VALUE IF NOT EXISTS 'Cleaning';
ALTER TYPE public.business_category ADD VALUE IF NOT EXISTS 'Professional Services';
ALTER TYPE public.business_category ADD VALUE IF NOT EXISTS 'Dentists & Opticians';
ALTER TYPE public.business_category ADD VALUE IF NOT EXISTS 'Takeaways';

-- Newsletter: insert-only for the public, validated
DROP POLICY IF EXISTS "Anyone can subscribe to newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Public can subscribe with a valid email"
  ON public.newsletter_subscribers FOR INSERT TO anon, authenticated
  WITH CHECK (
    char_length(email) <= 255
    AND email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'
    AND is_active = true
  );
CREATE UNIQUE INDEX IF NOT EXISTS newsletter_subscribers_email_lower_key ON public.newsletter_subscribers (lower(email));
REVOKE SELECT, UPDATE, DELETE ON public.newsletter_subscribers FROM anon;
GRANT INSERT ON public.newsletter_subscribers TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.newsletter_subscribers TO authenticated;
GRANT ALL ON public.newsletter_subscribers TO service_role;

-- Owner contact recorded on approved claims
ALTER TABLE public.businesses
  ADD COLUMN IF NOT EXISTS owner_name text,
  ADD COLUMN IF NOT EXISTS owner_email text,
  ADD COLUMN IF NOT EXISTS owner_phone text,
  ADD COLUMN IF NOT EXISTS claimed_at timestamptz;

-- Listing submissions
CREATE TABLE public.listing_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_type text NOT NULL DEFAULT 'new' CHECK (submission_type IN ('new','claim')),
  business_id uuid REFERENCES public.businesses(id) ON DELETE SET NULL,
  business_name text NOT NULL CHECK (char_length(business_name) BETWEEN 1 AND 150),
  category text CHECK (char_length(category) <= 60),
  description text CHECK (char_length(description) <= 2000),
  address text CHECK (char_length(address) <= 300),
  phone text CHECK (char_length(phone) <= 30),
  website text CHECK (char_length(website) <= 300),
  email text CHECK (char_length(email) <= 255),
  facebook text CHECK (char_length(facebook) <= 300),
  instagram text CHECK (char_length(instagram) <= 300),
  contact_name text NOT NULL CHECK (char_length(contact_name) BETWEEN 1 AND 120),
  contact_email text NOT NULL CHECK (char_length(contact_email) <= 255 AND contact_email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'),
  contact_phone text CHECK (char_length(contact_phone) <= 30),
  contact_role text CHECK (char_length(contact_role) <= 80),
  proof text CHECK (char_length(proof) <= 1000),
  town text NOT NULL DEFAULT 'grantham' CHECK (char_length(town) <= 60),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz
);

GRANT INSERT ON public.listing_submissions TO anon, authenticated;
GRANT SELECT, UPDATE ON public.listing_submissions TO authenticated;
GRANT ALL ON public.listing_submissions TO service_role;

ALTER TABLE public.listing_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can submit pending listings"
  ON public.listing_submissions FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'pending' AND admin_notes IS NULL AND reviewed_at IS NULL);
CREATE POLICY "Admins can view submissions"
  ON public.listing_submissions FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update submissions"
  ON public.listing_submissions FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Basic rate limit: max 3 submissions per contact email per hour, 30 overall per 10 minutes
CREATE OR REPLACE FUNCTION public.limit_listing_submissions()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (SELECT count(*) FROM public.listing_submissions
      WHERE lower(contact_email) = lower(NEW.contact_email)
        AND created_at > now() - interval '1 hour') >= 3 THEN
    RAISE EXCEPTION 'Too many submissions. Please try again later.' USING ERRCODE = 'P0001';
  END IF;
  IF (SELECT count(*) FROM public.listing_submissions
      WHERE created_at > now() - interval '10 minutes') >= 30 THEN
    RAISE EXCEPTION 'Too many submissions. Please try again later.' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER listing_submissions_rate_limit
  BEFORE INSERT ON public.listing_submissions
  FOR EACH ROW EXECUTE FUNCTION public.limit_listing_submissions();