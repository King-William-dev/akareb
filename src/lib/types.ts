export type Goat = {
  id: string;
  slug: string;
  name: string;
  category: string;
  age_range: string;
  sex: string;
  pregnancy_status: string | null;
  price_ugx: number | null;
  status: string;
  description: string;
  image_url: string;
  is_available: boolean;
  featured: boolean;
  created_at?: string;
};

export type CatalogItem = {
  id: string;
  name: string;
  kind: 'product' | 'service';
  category: string;
  description: string;
  image_url: string;
  is_published: boolean;
  created_at?: string;
};

export type SiteSettings = {
  id: number;
  company_name: string;
  location: string;
  postal_address: string;
  phone_primary: string;
  phone_secondary: string;
  email: string;
  internship_without_accommodation_ugx: number;
  internship_with_accommodation_ugx: number;
};

export type Inquiry = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  source: string;
  created_at: string;
};
