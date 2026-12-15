/*
# Add editable showcase products and services

1. New Table
- `catalog_items` — public cards for products and services with a name, category, description, image, and publish toggle.

2. Security
- RLS is enabled.
- Visitors can read published items only.
- Signed-in administrators can create, edit, and remove showcase items.
- Grants and policies are limited to the operations used by the website.

3. Seed content
- Poultry, Fisheries, Black Soldier Fly Farming, Premium Pastures, and Agricultural Consultancy are added as editable starting cards.
*/

CREATE TABLE IF NOT EXISTS public.catalog_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('product', 'service')),
  category text NOT NULL,
  description text NOT NULL,
  image_url text NOT NULL,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.catalog_items ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.catalog_items TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.catalog_items TO authenticated;

DROP POLICY IF EXISTS "Public can view published catalog items" ON public.catalog_items;
CREATE POLICY "Public can view published catalog items"
ON public.catalog_items FOR SELECT
TO anon, authenticated
USING (is_published = true OR public.is_akareb_admin());

DROP POLICY IF EXISTS "Admins can add catalog items" ON public.catalog_items;
CREATE POLICY "Admins can add catalog items"
ON public.catalog_items FOR INSERT
TO authenticated
WITH CHECK (public.is_akareb_admin());

DROP POLICY IF EXISTS "Admins can update catalog items" ON public.catalog_items;
CREATE POLICY "Admins can update catalog items"
ON public.catalog_items FOR UPDATE
TO authenticated
USING (public.is_akareb_admin())
WITH CHECK (public.is_akareb_admin());

DROP POLICY IF EXISTS "Admins can delete catalog items" ON public.catalog_items;
CREATE POLICY "Admins can delete catalog items"
ON public.catalog_items FOR DELETE
TO authenticated
USING (public.is_akareb_admin());

INSERT INTO public.catalog_items (name, kind, category, description, image_url)
VALUES
  ('Poultry', 'product', 'Poultry production', 'Quality poultry products, breeds and practical guidance for productive flocks.', 'https://images.pexels.com/photos/36660076/pexels-photo-36660076.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  ('Fisheries', 'product', 'Fish farming', 'Fingerlings and hands-on support for farmers building resilient fish enterprises.', 'https://images.pexels.com/photos/7509417/pexels-photo-7509417.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  ('Black Soldier Fly Farming', 'service', 'Circular agriculture', 'Turn organic waste into a reliable alternative protein source for animal feed.', 'https://images.pexels.com/photos/8250731/pexels-photo-8250731.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  ('Premium Pastures', 'product', 'Forage & seeds', 'Pasture varieties and forage solutions that keep livestock growing strong.', 'https://images.pexels.com/photos/2909069/pexels-photo-2909069.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'),
  ('Agricultural Consultancy', 'service', 'Farm advisory', 'Practical farm planning, breeding guidance and sustainable production advice.', 'https://images.pexels.com/photos/17811489/pexels-photo-17811489.jpeg?auto=compress&cs=tinysrgb&h=650&w=940')
ON CONFLICT DO NOTHING;