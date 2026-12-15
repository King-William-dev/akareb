/*
# Separate public and administrator catalog read policies

1. Modified tables
- `goats` — public visitors now use a public-only availability policy; authenticated administrators use a separate administrator policy.
- `catalog_items` — public visitors now use a published-only policy; authenticated administrators use a separate administrator policy.

2. Security
- Anonymous visitors no longer need execute permission on the administrator helper function to read public content.
- Administrator access remains restricted to authenticated users whose server-assigned profile role is `admin`.
*/

DROP POLICY IF EXISTS "Public can view available goats" ON public.goats;
DROP POLICY IF EXISTS "Authenticated users can view goats" ON public.goats;
CREATE POLICY "Public can view available goats"
ON public.goats FOR SELECT
TO anon
USING (is_available = true);
CREATE POLICY "Authenticated users can view goats"
ON public.goats FOR SELECT
TO authenticated
USING (is_available = true OR public.is_akareb_admin());

DROP POLICY IF EXISTS "Public can view published catalog items" ON public.catalog_items;
DROP POLICY IF EXISTS "Authenticated users can view catalog items" ON public.catalog_items;
CREATE POLICY "Public can view published catalog items"
ON public.catalog_items FOR SELECT
TO anon
USING (is_published = true);
CREATE POLICY "Authenticated users can view catalog items"
ON public.catalog_items FOR SELECT
TO authenticated
USING (is_published = true OR public.is_akareb_admin());