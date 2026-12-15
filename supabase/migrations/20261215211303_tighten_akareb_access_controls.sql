/*
# Tighten AKAREB access controls

1. Modified security model
- Public visitors can only read published public content and create bounded contact enquiries.
- Authenticated administrators keep the required catalog, enquiry, and settings access.
- Profiles are readable only by the signed-in owner.

2. Security changes
- Remove broad default table privileges from `anon` and `authenticated`.
- Replace the exposed SECURITY DEFINER admin helper with direct checks against the server-created profile role inside RLS policies.
- Revoke remote execution of the old helper and remove it.
- Replace the unrestricted enquiry insert check with length and content bounds at the database boundary.
*/

REVOKE ALL ON TABLE public.profiles, public.goats, public.inquiries, public.site_settings, public.catalog_items FROM anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.goats TO authenticated;
GRANT SELECT ON public.goats TO anon;
GRANT INSERT ON public.inquiries TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.inquiries TO authenticated;
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT UPDATE ON public.site_settings TO authenticated;
GRANT SELECT ON public.catalog_items TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.catalog_items TO authenticated;

DROP POLICY IF EXISTS "Profiles are visible to their owner or admins" ON public.profiles;
CREATE POLICY "Profiles are visible to their owner"
ON public.profiles FOR SELECT
TO authenticated
USING (id = auth.uid());

DROP POLICY IF EXISTS "Admins can add goats" ON public.goats;
CREATE POLICY "Admins can add goats"
ON public.goats FOR INSERT
TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
DROP POLICY IF EXISTS "Admins can update goats" ON public.goats;
CREATE POLICY "Admins can update goats"
ON public.goats FOR UPDATE
TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
DROP POLICY IF EXISTS "Admins can delete goats" ON public.goats;
CREATE POLICY "Admins can delete goats"
ON public.goats FOR DELETE
TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
DROP POLICY IF EXISTS "Authenticated users can view goats" ON public.goats;
CREATE POLICY "Authenticated users can view goats"
ON public.goats FOR SELECT
TO authenticated
USING (is_available = true OR EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

DROP POLICY IF EXISTS "Public can submit inquiries" ON public.inquiries;
CREATE POLICY "Public can submit inquiries"
ON public.inquiries FOR INSERT
TO anon, authenticated
WITH CHECK (
  char_length(trim(name)) BETWEEN 1 AND 120
  AND char_length(trim(phone)) BETWEEN 3 AND 40
  AND char_length(trim(message)) BETWEEN 1 AND 5000
);
DROP POLICY IF EXISTS "Admins can read inquiries" ON public.inquiries;
CREATE POLICY "Admins can read inquiries"
ON public.inquiries FOR SELECT
TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
DROP POLICY IF EXISTS "Admins can update inquiries" ON public.inquiries;
CREATE POLICY "Admins can update inquiries"
ON public.inquiries FOR UPDATE
TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
DROP POLICY IF EXISTS "Admins can delete inquiries" ON public.inquiries;
CREATE POLICY "Admins can delete inquiries"
ON public.inquiries FOR DELETE
TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

DROP POLICY IF EXISTS "Admins can update company settings" ON public.site_settings;
CREATE POLICY "Admins can update company settings"
ON public.site_settings FOR UPDATE
TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

DROP POLICY IF EXISTS "Admins can add catalog items" ON public.catalog_items;
CREATE POLICY "Admins can add catalog items"
ON public.catalog_items FOR INSERT
TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
DROP POLICY IF EXISTS "Admins can update catalog items" ON public.catalog_items;
CREATE POLICY "Admins can update catalog items"
ON public.catalog_items FOR UPDATE
TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
DROP POLICY IF EXISTS "Admins can delete catalog items" ON public.catalog_items;
CREATE POLICY "Admins can delete catalog items"
ON public.catalog_items FOR DELETE
TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
DROP POLICY IF EXISTS "Authenticated users can view catalog items" ON public.catalog_items;
CREATE POLICY "Authenticated users can view catalog items"
ON public.catalog_items FOR SELECT
TO authenticated
USING (is_published = true OR EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

REVOKE EXECUTE ON FUNCTION public.is_akareb_admin() FROM PUBLIC, anon, authenticated;
DROP FUNCTION IF EXISTS public.is_akareb_admin();