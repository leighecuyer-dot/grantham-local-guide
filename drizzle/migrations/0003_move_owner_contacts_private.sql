CREATE TABLE public.business_owners (
  business_id uuid PRIMARY KEY REFERENCES public.businesses(id) ON DELETE CASCADE,
  owner_name text,
  owner_email text,
  owner_phone text,
  claimed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.business_owners TO authenticated;
GRANT ALL ON public.business_owners TO service_role;
ALTER TABLE public.business_owners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage owners" ON public.business_owners FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

INSERT INTO public.business_owners (business_id, owner_name, owner_email, owner_phone, claimed_at)
SELECT id, owner_name, owner_email, owner_phone, claimed_at FROM public.businesses
WHERE owner_name IS NOT NULL OR owner_email IS NOT NULL OR owner_phone IS NOT NULL;

UPDATE public.businesses SET owner_name = NULL, owner_email = NULL, owner_phone = NULL
WHERE owner_name IS NOT NULL OR owner_email IS NOT NULL OR owner_phone IS NOT NULL;

-- Guarantee nothing personal is ever written to the public table again.
CREATE OR REPLACE FUNCTION public.strip_business_owner_pii()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.owner_name := NULL; NEW.owner_email := NULL; NEW.owner_phone := NULL;
  RETURN NEW;
END;
$$;
CREATE TRIGGER businesses_strip_owner_pii BEFORE INSERT OR UPDATE ON public.businesses
  FOR EACH ROW EXECUTE FUNCTION public.strip_business_owner_pii();

COMMENT ON COLUMN public.businesses.owner_name IS 'DEPRECATED: moved to business_owners (always NULL)';
COMMENT ON COLUMN public.businesses.owner_email IS 'DEPRECATED: moved to business_owners (always NULL)';
COMMENT ON COLUMN public.businesses.owner_phone IS 'DEPRECATED: moved to business_owners (always NULL)';