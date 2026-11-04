DROP POLICY IF EXISTS "Public can view business images" ON storage.objects;
CREATE POLICY "Admins can list business images" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'business-images' AND public.has_role(auth.uid(), 'admin'::public.app_role));