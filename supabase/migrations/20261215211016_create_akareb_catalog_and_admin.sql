/*
# Create AKAREB catalog, enquiries, and admin access

1. New Tables
- `profiles` — one row per signed-in account, with a server-assigned `role` of `admin` or `pending`.
- `goats` — public marketplace listings with category, age, sex, pregnancy status, price, description, image, and availability.
- `inquiries` — customer enquiries submitted from the public contact form or WhatsApp follow-up flows.
- `site_settings` — the single editable company profile and internship pricing record.

2. Security
- RLS is enabled on every new table.
- Public visitors can read only available goat listings and the public site settings.
- Public visitors can create enquiries but cannot read, edit, or delete them.
- Signed-in administrators can manage goats, enquiries, and site settings.
- Additional signed-in accounts are created as `pending` and cannot manage the catalog.
- The first signed-in account is assigned `admin` by the database trigger.
- Privileged checks use a SECURITY DEFINER helper with a fixed search path.
- Grants are limited to the roles and operations used by the website.

3. Seed content
- The marketplace is populated with the requested goat categories and prices.
- The two ambiguous buck prices are intentionally unpublished with a null price and a `Price to confirm` status.
- Default company contact details and internship package prices are inserted using the stable record id `1`.

4. Important notes
- Goat availability is controlled by `is_available`; unavailable listings remain visible to administrators but are hidden from public visitors.
- Customer-submitted enquiry text is stored as plain text and rendered as text by the website.
*/

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  role text NOT NULL DEFAULT 'pending' CHECK (role IN ('admin', 'pending')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.goats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  category text NOT NULL,
  age_range text NOT NULL,
  sex text NOT NULL,
  pregnancy_status text,
  price_ugx numeric,
  status text NOT NULL DEFAULT 'Available',
  description text NOT NULL,
  image_url text NOT NULL,
  is_available boolean NOT NULL DEFAULT true,
  featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text NOT NULL,
  email text,
  message text NOT NULL,
  source text NOT NULL DEFAULT 'contact_form',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.site_settings (
  id integer PRIMARY KEY CHECK (id = 1),
  company_name text NOT NULL,
  location text NOT NULL,
  postal_address text NOT NULL,
  phone_primary text NOT NULL,
  phone_secondary text NOT NULL,
  email text NOT NULL,
  internship_without_accommodation_ugx numeric NOT NULL,
  internship_with_accommodation_ugx numeric NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.is_akareb_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.handle_akareb_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    CASE WHEN NOT EXISTS (SELECT 1 FROM public.profiles WHERE role = 'admin') THEN 'admin' ELSE 'pending' END
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_akareb ON auth.users;
CREATE TRIGGER on_auth_user_created_akareb
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_akareb_new_user();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.goats TO authenticated;
GRANT SELECT ON public.goats TO anon;
GRANT INSERT ON public.inquiries TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.inquiries TO authenticated;
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT UPDATE ON public.site_settings TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_akareb_admin() TO authenticated;
REVOKE EXECUTE ON FUNCTION public.is_akareb_admin() FROM anon;
REVOKE EXECUTE ON FUNCTION public.handle_akareb_new_user() FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS "Profiles are visible to their owner or admins" ON public.profiles;
CREATE POLICY "Profiles are visible to their owner or admins"
ON public.profiles FOR SELECT
TO authenticated
USING (id = auth.uid() OR public.is_akareb_admin());

DROP POLICY IF EXISTS "Public can view available goats" ON public.goats;
CREATE POLICY "Public can view available goats"
ON public.goats FOR SELECT
TO anon, authenticated
USING (is_available = true OR public.is_akareb_admin());

DROP POLICY IF EXISTS "Admins can add goats" ON public.goats;
CREATE POLICY "Admins can add goats"
ON public.goats FOR INSERT
TO authenticated
WITH CHECK (public.is_akareb_admin());

DROP POLICY IF EXISTS "Admins can update goats" ON public.goats;
CREATE POLICY "Admins can update goats"
ON public.goats FOR UPDATE
TO authenticated
USING (public.is_akareb_admin())
WITH CHECK (public.is_akareb_admin());

DROP POLICY IF EXISTS "Admins can delete goats" ON public.goats;
CREATE POLICY "Admins can delete goats"
ON public.goats FOR DELETE
TO authenticated
USING (public.is_akareb_admin());

DROP POLICY IF EXISTS "Public can submit inquiries" ON public.inquiries;
CREATE POLICY "Public can submit inquiries"
ON public.inquiries FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can read inquiries" ON public.inquiries;
CREATE POLICY "Admins can read inquiries"
ON public.inquiries FOR SELECT
TO authenticated
USING (public.is_akareb_admin());

DROP POLICY IF EXISTS "Admins can update inquiries" ON public.inquiries;
CREATE POLICY "Admins can update inquiries"
ON public.inquiries FOR UPDATE
TO authenticated
USING (public.is_akareb_admin())
WITH CHECK (public.is_akareb_admin());

DROP POLICY IF EXISTS "Admins can delete inquiries" ON public.inquiries;
CREATE POLICY "Admins can delete inquiries"
ON public.inquiries FOR DELETE
TO authenticated
USING (public.is_akareb_admin());

DROP POLICY IF EXISTS "Public can view company settings" ON public.site_settings;
CREATE POLICY "Public can view company settings"
ON public.site_settings FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Admins can update company settings" ON public.site_settings;
CREATE POLICY "Admins can update company settings"
ON public.site_settings FOR UPDATE
TO authenticated
USING (public.is_akareb_admin())
WITH CHECK (public.is_akareb_admin());

INSERT INTO public.site_settings (
  id, company_name, location, postal_address, phone_primary, phone_secondary, email,
  internship_without_accommodation_ugx, internship_with_accommodation_ugx
) VALUES (
  1,
  'AKAREB BREEDERS LTD',
  'Obilai, Omodoi, Soroti City, Uganda',
  'P.O. Box 291232, Soroti City, Uganda',
  '+256 393 104 699',
  '+256 772 233 328',
  'akarebbreeders@gmail.com',
  150000,
  250000
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.goats (slug, name, category, age_range, sex, pregnancy_status, price_ugx, status, description, image_url, is_available, featured)
VALUES
  ('male-kid-3-6-months', 'Male Kid', 'Kids', '3–6 months', 'Male', NULL, 450000, 'Available', 'A promising young Boer kid with a strong frame and excellent potential for a healthy breeding journey.', 'https://images.pexels.com/photos/29405430/pexels-photo-29405430.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', true, true),
  ('female-kid-3-6-months', 'Female Kid', 'Kids', '3–6 months', 'Female', NULL, 500000, 'Available', 'A well-grown female kid selected for vitality, conformation and future herd value.', 'https://images.pexels.com/photos/27795098/pexels-photo-27795098.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', true, true),
  ('doe-1-2-years', 'Doe', 'Does', '1–2 years', 'Female', NULL, 1200000, 'Available', 'A mature young doe suited to farmers building a productive, quality breeding herd.', 'https://images.pexels.com/photos/20943676/pexels-photo-20943676.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', true, true),
  ('doe-3-years', 'Doe', 'Does', '3 years', 'Female', NULL, 800000, 'Available', 'A proven-age doe for farmers seeking a reliable female addition to the herd.', 'https://images.pexels.com/photos/4939980/pexels-photo-4939980.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', true, false),
  ('doeling-6-12-months', 'Doeling', 'Doelings', '6–12 months', 'Female', NULL, 1200000, 'Available', 'A carefully raised young female goat with strong future breeding potential.', 'https://images.pexels.com/photos/29405429/pexels-photo-29405429.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', true, false),
  ('pregnant-doe-1-2-years', 'Pregnant Doe', 'Pregnant Does', '1–2 years', 'Female', 'Pregnant', 1800000, 'Available', 'A valuable breeding prospect for farmers ready to grow their herd with confidence.', 'https://images.pexels.com/photos/27795098/pexels-photo-27795098.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', true, true),
  ('buck-1-2-years', 'Buck', 'Bucks', '1–2 years', 'Male', NULL, NULL, 'Price to confirm', 'A strong young buck listing reserved until the current price is confirmed by the farm team.', 'https://images.pexels.com/photos/29405430/pexels-photo-29405430.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false),
  ('buck-3-years', 'Buck', 'Bucks', '3 years', 'Male', NULL, NULL, 'Price to confirm', 'An adult buck listing reserved until the current price is confirmed by the farm team.', 'https://images.pexels.com/photos/4939980/pexels-photo-4939980.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false),
  ('buckling-6-12-months', 'Buckling', 'Bucklings', '6–12 months', 'Male', NULL, 850000, 'Available', 'A vigorous young male goat for farmers investing in healthy, quality genetics.', 'https://images.pexels.com/photos/20943676/pexels-photo-20943676.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', true, false)
ON CONFLICT (slug) DO NOTHING;

CREATE INDEX IF NOT EXISTS goats_category_idx ON public.goats(category);
CREATE INDEX IF NOT EXISTS goats_available_idx ON public.goats(is_available);
CREATE INDEX IF NOT EXISTS inquiries_created_at_idx ON public.inquiries(created_at DESC);