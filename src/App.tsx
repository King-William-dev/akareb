import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BedDouble,
  BookOpen,
  Check,
  CircleCheck,
  FlaskConical,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Quote,
  Sprout,
  Tractor,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import AdminDashboard from '@/components/AdminDashboard';
import { supabase } from '@/lib/supabase';
import type { CatalogItem, Goat, SiteSettings } from '@/lib/types';

const goatImage = 'https://images.pexels.com/photos/29405430/pexels-photo-29405430.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
const poultryImage = 'https://images.pexels.com/photos/36660076/pexels-photo-36660076.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
const fishImage = 'https://images.pexels.com/photos/7509417/pexels-photo-7509417.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
const pastureImage = 'https://images.pexels.com/photos/2909069/pexels-photo-2909069.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
const flyImage = 'https://images.pexels.com/photos/8250731/pexels-photo-8250731.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

const defaultSettings: SiteSettings = {
  id: 1,
  company_name: 'AKAREB BREEDERS LTD',
  location: 'Obilai, Omodoi, Soroti City, Uganda',
  postal_address: 'P.O. Box 291232, Soroti City, Uganda',
  phone_primary: '+256 393 104 699',
  phone_secondary: '+256 772 233 328',
  email: 'akarebbreeders@gmail.com',
  internship_without_accommodation_ugx: 150000,
  internship_with_accommodation_ugx: 250000,
};

const fallbackGoats: Goat[] = [
  { id: 'fallback-1', slug: 'male-kid', name: 'Male Kid', category: 'Kids', age_range: '3–6 months', sex: 'Male', pregnancy_status: null, price_ugx: 450000, status: 'Available', description: 'A promising young Boer kid with a strong frame and excellent potential for a healthy breeding journey.', image_url: goatImage, is_available: true, featured: true },
  { id: 'fallback-2', slug: 'female-kid', name: 'Female Kid', category: 'Kids', age_range: '3–6 months', sex: 'Female', pregnancy_status: null, price_ugx: 500000, status: 'Available', description: 'A well-grown female kid selected for vitality, conformation and future herd value.', image_url: 'https://images.pexels.com/photos/27795098/pexels-photo-27795098.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', is_available: true, featured: true },
  { id: 'fallback-3', slug: 'doe-1-2-years', name: 'Doe', category: 'Does', age_range: '1–2 years', sex: 'Female', pregnancy_status: null, price_ugx: 1200000, status: 'Available', description: 'A mature young doe suited to farmers building a productive, quality breeding herd.', image_url: 'https://images.pexels.com/photos/20943676/pexels-photo-20943676.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', is_available: true, featured: true },
  { id: 'fallback-4', slug: 'pregnant-doe', name: 'Pregnant Doe', category: 'Pregnant Does', age_range: '1–2 years', sex: 'Female', pregnancy_status: 'Pregnant', price_ugx: 1800000, status: 'Available', description: 'A valuable breeding prospect for farmers ready to grow their herd with confidence.', image_url: 'https://images.pexels.com/photos/4939980/pexels-photo-4939980.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', is_available: true, featured: false },
  { id: 'fallback-5', slug: 'buckling', name: 'Buckling', category: 'Bucklings', age_range: '6–12 months', sex: 'Male', pregnancy_status: null, price_ugx: 850000, status: 'Available', description: 'A vigorous young male goat for farmers investing in healthy, quality genetics.', image_url: 'https://images.pexels.com/photos/29405429/pexels-photo-29405429.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', is_available: true, featured: false },
];

const fallbackItems: CatalogItem[] = [
  { id: 'poultry', name: 'Poultry', kind: 'product', category: 'Poultry production', description: 'Quality poultry products, breeds and practical guidance for productive flocks.', image_url: poultryImage, is_published: true },
  { id: 'fisheries', name: 'Fisheries', kind: 'product', category: 'Fish farming', description: 'Fingerlings and hands-on support for farmers building resilient fish enterprises.', image_url: fishImage, is_published: true },
  { id: 'flies', name: 'Black Soldier Fly Farming', kind: 'service', category: 'Circular agriculture', description: 'Turn organic waste into a reliable alternative protein source for animal feed.', image_url: flyImage, is_published: true },
  { id: 'pastures', name: 'Premium Pastures', kind: 'product', category: 'Forage & seeds', description: 'Pasture varieties and forage solutions that keep livestock growing strong.', image_url: pastureImage, is_published: true },
];

const formatUgx = (value: number | null): string => value === null ? 'Price on request' : `UGX ${new Intl.NumberFormat('en-UG').format(value)}`;
const whatsappUrl = (message: string): string => `https://wa.me/256772233328?text=${encodeURIComponent(message)}`;

function App() {
  const [goats, setGoats] = useState<Goat[]>(fallbackGoats);
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>(fallbackItems);
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [activeCategory, setActiveCategory] = useState('All goats');
  const [selectedGoat, setSelectedGoat] = useState<Goat | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [sessionEmail, setSessionEmail] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [contactStatus, setContactStatus] = useState('');
  const [contactForm, setContactForm] = useState({ name: '', phone: '', email: '', message: '' });

  const loadPublicData = async (): Promise<void> => {
    const [goatResult, itemResult, settingsResult] = await Promise.all([
      supabase.from('goats').select('*').eq('is_available', true).order('featured', { ascending: false }).order('created_at', { ascending: false }),
      supabase.from('catalog_items').select('*').eq('is_published', true).order('created_at', { ascending: true }),
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    ]);
    if (!goatResult.error && goatResult.data?.length) setGoats(goatResult.data as Goat[]);
    if (!itemResult.error && itemResult.data?.length) setCatalogItems(itemResult.data as CatalogItem[]);
    if (!settingsResult.error && settingsResult.data) setSettings(settingsResult.data as SiteSettings);
  };

  useEffect(() => {
    void loadPublicData();
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setSessionEmail(data.session.user.email ?? '');
        void refreshAdminAccess(data.session.user.id);
      }
    });
    const { data } = supabase.auth.onAuthStateChange((_, nextSession) => {
      setSessionEmail(nextSession?.user.email ?? '');
      if (nextSession?.user) void refreshAdminAccess(nextSession.user.id);
      else setIsAdmin(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const refreshAdminAccess = async (userId: string): Promise<void> => {
    const { data } = await supabase.from('profiles').select('role').eq('id', userId).maybeSingle();
    setIsAdmin(data?.role === 'admin');
  };

  const handleAuth = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setAuthMessage('');
    const result = authMode === 'signin'
      ? await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword })
      : await supabase.auth.signUp({ email: authEmail, password: authPassword });
    if (result.error) {
      setAuthMessage('We could not sign you in with those details. Please check your email and password.');
      return;
    }
    const user = result.data.user;
    if (user) {
      await refreshAdminAccess(user.id);
      setSessionEmail(user.email ?? authEmail);
    }
    setAuthMessage(authMode === 'signup' ? 'Account created. You can now open the administrator area.' : 'Signed in successfully.');
    setAuthPassword('');
  };

  const openAdmin = (): void => {
    if (sessionEmail && isAdmin) setShowAdmin(true);
    else setShowAuth(true);
  };

  const handleSignOut = async (): Promise<void> => {
    await supabase.auth.signOut();
    setShowAdmin(false);
    setIsAdmin(false);
    setSessionEmail('');
  };

  const handleContactSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setContactStatus('');
    const { error } = await supabase.from('inquiries').insert({ ...contactForm, source: 'contact_form' });
    if (error) {
      setContactStatus('We could not send your message right now. Please use WhatsApp or call us directly.');
      return;
    }
    setContactForm({ name: '', phone: '', email: '', message: '' });
    setContactStatus('Thank you. Your enquiry is with the AKAREB team.');
  };

  const categories = useMemo(() => ['All goats', ...Array.from(new Set(goats.map((goat) => goat.category)))], [goats]);
  const filteredGoats = activeCategory === 'All goats' ? goats : goats.filter((goat) => goat.category === activeCategory);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#fbfaf7] text-[#2b211b]">
      <header className="sticky top-0 z-40 border-b border-[#2b211b]/10 bg-[#fbfaf7]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#home" className="flex items-center gap-3" onClick={() => setMobileMenuOpen(false)}><BrandMark /><div><p className="font-display text-lg font-bold leading-none tracking-tight sm:text-xl">AKAREB</p><p className="mt-1 text-[9px] font-bold uppercase tracking-[0.22em] text-[#237346]">Breeders Ltd.</p></div></a>
          <nav className="hidden items-center gap-6 lg:flex">{['About', 'Products', 'Goat sales', 'Internships', 'Contact'].map((label) => <a key={label} href={`#${label === 'Goat sales' ? 'goats' : label.toLowerCase()}`} className="text-sm font-semibold text-[#6c625b] transition hover:text-[#237346]">{label}</a>)}<button onClick={openAdmin} className="rounded-full border border-[#2b211b]/15 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#2b211b] transition hover:border-[#237346] hover:text-[#237346]">Admin</button></nav>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="rounded-full bg-[#f2eee7] p-2.5 lg:hidden" aria-label="Open menu">{mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
        {mobileMenuOpen && <nav className="border-t border-[#2b211b]/10 bg-[#fbfaf7] px-5 py-4 lg:hidden"><div className="flex flex-col gap-1">{['About', 'Products', 'Goat sales', 'Internships', 'Contact'].map((label) => <a key={label} href={`#${label === 'Goat sales' ? 'goats' : label.toLowerCase()}`} onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-3 py-3 text-sm font-semibold text-[#6c625b] hover:bg-[#f2eee7]">{label}</a>)}<button onClick={() => { setMobileMenuOpen(false); openAdmin(); }} className="mt-2 flex items-center justify-between rounded-xl bg-[#2b211b] px-3 py-3 text-left text-sm font-semibold text-white">Administrator access <ArrowRight size={16} /></button></div></nav>}
      </header>

      <main>
        <section id="home" className="relative isolate overflow-hidden bg-[#2b211b] text-white"><div className="absolute inset-0 -z-10 bg-cover bg-center opacity-35" style={{ backgroundImage: `url(${goatImage})` }} /><div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#2b211b] via-[#2b211b]/85 to-[#2b211b]/25" /><div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-16 sm:py-28 lg:grid-cols-[1.02fr_.98fr] lg:px-8 lg:py-36"><div className="animate-rise"><div className="mb-7 flex items-center gap-3 text-[#d3a33f]"><span className="h-px w-12 bg-[#d3a33f]" /><span className="text-xs font-bold uppercase tracking-[0.24em]">Obilai · Soroti City</span></div><h1 className="max-w-3xl font-display text-5xl font-bold leading-[1.05] tracking-[-0.04em] sm:text-7xl">Where quality <span className="text-[#d3a33f]">hatches</span> & thrives.</h1><p className="mt-7 max-w-xl text-base leading-8 text-white/75 sm:text-lg">Quality livestock, superior genetics and sustainable agricultural solutions for farmers, entrepreneurs and institutions across Uganda.</p><div className="mt-9 flex flex-col gap-3 sm:flex-row"><a href="#goats" className="group flex items-center justify-center gap-3 rounded-full bg-[#d3a33f] px-6 py-3.5 text-sm font-bold text-[#2b211b] transition hover:bg-[#edc86d]">Explore goat sales <ArrowRight size={17} className="transition group-hover:translate-x-1" /></a><a href={whatsappUrl('Hello AKAREB BREEDERS LTD. I would like to learn more about your livestock and agricultural services.')} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-3 rounded-full border border-white/30 px-6 py-3.5 text-sm font-bold text-white transition hover:border-white hover:bg-white/10"><MessageCircle size={17} /> WhatsApp us</a></div><div className="mt-12 flex flex-wrap gap-x-8 gap-y-4 border-t border-white/15 pt-6 text-sm text-white/65"><span><strong className="mr-2 text-white">01</strong> Superior genetics</span><span><strong className="mr-2 text-white">02</strong> Practical advice</span><span><strong className="mr-2 text-white">03</strong> Trusted service</span></div></div><div className="hidden justify-end lg:flex"><div className="relative h-[510px] w-[390px] rotate-2 overflow-hidden rounded-[11rem_11rem_1.5rem_1.5rem] border-8 border-white/10 shadow-2xl"><img src={goatImage} alt="Boer goats in a green farm pasture" className="h-full w-full object-cover" /><div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-[#fbfaf7]/95 p-5 text-[#2b211b] shadow-lg"><div className="flex items-center gap-3"><div className="rounded-full bg-[#eaf5ee] p-2 text-[#237346]"><Award size={18} /></div><div><p className="text-[10px] font-bold uppercase tracking-wider text-[#8b8179]">Our promise</p><p className="font-display text-lg font-bold">Healthy stock. Honest guidance.</p></div></div></div></div></div></div></section>

        <section className="border-b border-[#2b211b]/10 bg-white"><div className="mx-auto grid max-w-7xl divide-y divide-[#2b211b]/10 px-5 py-7 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-8"><Stat value="01" label="Quality breeding" detail="Selected livestock & inputs" /><Stat value="02" label="Integrated farming" detail="From feed to farm planning" /><Stat value="03" label="Local expertise" detail="Rooted in Soroti City" /></div></section>

        <section id="about" className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8"><div className="grid gap-14 lg:grid-cols-[.82fr_1.18fr] lg:items-center"><div><SectionKicker>Our story</SectionKicker><h2 className="mt-4 max-w-lg font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Growing a better future, one farm at a time.</h2><p className="mt-6 max-w-xl text-base leading-8 text-[#6c625b]">AKAREB BREEDERS LTD is an agricultural enterprise in Obilai, Omodoi, bringing together responsible Boer goat breeding, poultry, fisheries, black soldier fly farming, premium pastures and practical consultancy.</p><p className="mt-4 max-w-xl text-base leading-8 text-[#6c625b]">We work with farmers, young entrepreneurs and institutions who want to turn good agricultural ideas into healthy, sustainable businesses.</p><a href="#contact" className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-[#237346] hover:text-[#1a5a36]">Talk to the farm team <ArrowRight size={16} /></a></div><div className="grid gap-4 sm:grid-cols-2"><ValueCard icon={<TrendingUp size={20} />} title="Our mission" text="To be a centre of excellence for superior livestock and crop genetics, empowering youth and rural communities through sustainable breeding and reliable markets." /><ValueCard icon={<Sprout size={20} />} title="Our vision" text="To build a thriving, integrated agri-enterprise renowned for quality breeding, sustainable farming and fresh, hygienically packaged produce." /><ValueCard icon={<Users size={20} />} title="Inclusive growth" text="Creating enterprise, employment and access to productive assets for youth, women and farming families." /><ValueCard icon={<FlaskConical size={20} />} title="Circular farming" text="Turning organic waste into feed and value through eco-friendly, resource-smart agricultural practices." /></div></div></section>

        <section id="products" className="bg-[#f2eee7] py-20 sm:py-28"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><SectionKicker>What we do</SectionKicker><h2 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">Solutions that move farms forward.</h2></div><p className="max-w-sm text-sm leading-7 text-[#6c625b]">One trusted partner for the animals, inputs and insight behind a productive farm.</p></div><div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">{catalogItems.map((item, index) => <ServiceCard key={item.id} item={item} index={index} />)}</div></div></section>

        <section className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8"><div className="grid gap-5 lg:grid-cols-[1.3fr_.7fr]"><div className="group relative min-h-[380px] overflow-hidden rounded-[2rem] bg-[#2b211b] text-white"><img src={poultryImage} alt="Poultry on a farm" className="absolute inset-0 h-full w-full object-cover opacity-55 transition duration-700 group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-[#2b211b] via-[#2b211b]/30 to-transparent" /><div className="relative flex min-h-[380px] flex-col justify-end p-7 sm:p-10"><p className="text-xs font-bold uppercase tracking-[0.22em] text-[#d3a33f]">A farm built for impact</p><h3 className="mt-3 max-w-xl font-display text-3xl font-bold sm:text-4xl">Better genetics. Better practices. Better returns.</h3><p className="mt-4 max-w-lg text-sm leading-7 text-white/75">Our integrated approach connects responsible breeding with the everyday realities of feeding, managing and growing a successful enterprise.</p></div></div><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1"><MiniFeature icon={<Tractor size={20} />} title="Farm planning" text="Clear, practical steps from idea to operation." /><MiniFeature icon={<BookOpen size={20} />} title="Knowledge that travels" text="Hands-on guidance for confident decisions." /></div></div></section>

        <section id="goats" className="bg-[#2b211b] py-20 text-white sm:py-28"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end"><div><SectionKicker light>Goat marketplace</SectionKicker><h2 className="mt-4 max-w-2xl font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Find the right start for your herd.</h2><p className="mt-5 max-w-xl text-base leading-8 text-white/65">Browse selected Boer goats by category. Availability changes as the farm grows, so enquire for the most current details.</p></div><a href={whatsappUrl('Hello AKAREB BREEDERS LTD. I would like to enquire about available Boer goats.')} target="_blank" rel="noreferrer" className="flex w-fit items-center gap-2 rounded-full bg-[#d3a33f] px-5 py-3 text-sm font-bold text-[#2b211b] hover:bg-[#edc86d]"><MessageCircle size={17} /> Ask about availability</a></div><div className="mt-10 flex gap-2 overflow-x-auto pb-2">{categories.map((category) => <button key={category} onClick={() => setActiveCategory(category)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${activeCategory === category ? 'bg-white text-[#2b211b]' : 'border border-white/20 text-white/65 hover:border-white/50 hover:text-white'}`}>{category}</button>)}</div><div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{filteredGoats.map((goat) => <GoatCard key={goat.id} goat={goat} onSelect={() => setSelectedGoat(goat)} />)}</div>{filteredGoats.length === 0 && <div className="rounded-2xl border border-dashed border-white/20 p-8 text-center text-white/60">No goats are currently listed in this category. Contact the farm team for upcoming stock.</div>}</div></section>

        <section className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8"><div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:items-start"><div><SectionKicker>Know your goats</SectionKicker><h2 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">The right name helps you choose well.</h2><p className="mt-6 text-base leading-8 text-[#6c625b]">Whether you are beginning a herd or strengthening one, understanding the language of livestock makes every conversation clearer.</p></div><div className="grid gap-3 sm:grid-cols-2">{[['Kid', 'A baby goat of either sex.'], ['Doe', 'An adult female goat.'], ['Doeling', 'A young female under one year old that has not given birth.'], ['Buck / Billy', 'An adult male goat.'], ['Buckling', 'A young male goat.'], ['Yearling', 'A goat approximately one year old.']].map(([term, meaning]) => <div key={term} className="flex gap-4 rounded-2xl border border-[#2b211b]/10 bg-white p-5"><div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#eaf5ee] text-[#237346]"><Check size={15} /></div><div><p className="font-display text-lg font-bold">{term}</p><p className="mt-1 text-sm leading-6 text-[#6c625b]">{meaning}</p></div></div>)}</div></div></section>

        <section id="internships" className="bg-[#dcecdf] py-20 sm:py-28"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="grid gap-12 lg:grid-cols-[.9fr_1.1fr] lg:items-center"><div><SectionKicker>Learn by doing</SectionKicker><h2 className="mt-4 max-w-xl font-display text-4xl font-bold leading-tight sm:text-5xl">Start your agricultural journey here.</h2><p className="mt-6 max-w-xl text-base leading-8 text-[#496051]">We welcome passionate and creative interns who want practical experience in livestock, poultry, fisheries, pastures and sustainable farm enterprise.</p><a href={whatsappUrl('Hello AKAREB BREEDERS LTD. I am interested in an internship opportunity. Please share the next steps.')} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#237346] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#1a5a36]"><MessageCircle size={17} /> Enquire about internships</a></div><div className="grid gap-4 sm:grid-cols-2"><InternshipCard icon={<BookOpen size={21} />} title="Training only" price={settings.internship_without_accommodation_ugx} details="Structured practical training without accommodation." /><InternshipCard icon={<BedDouble size={21} />} title="Full placement" price={settings.internship_with_accommodation_ugx} details="Training, accommodation and meals included." /></div></div></div></section>

        <section id="contact" className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8"><div className="grid gap-12 lg:grid-cols-[.82fr_1.18fr]"><div><SectionKicker>Come say hello</SectionKicker><h2 className="mt-4 max-w-lg font-display text-4xl font-bold leading-tight sm:text-5xl">Let’s grow something good.</h2><p className="mt-6 max-w-md text-base leading-8 text-[#6c625b]">Questions about goats, farm inputs, consultancy or internships? Our team is ready to help you take the next step.</p><div className="mt-8 space-y-4"><ContactLine icon={<MapPin size={18} />} label="Visit us" value={settings.location} /><ContactLine icon={<Phone size={18} />} label="Call the farm" value={settings.phone_primary} href={`tel:${settings.phone_primary.replace(/ /g, '')}`} /><ContactLine icon={<Mail size={18} />} label="Email" value={settings.email} href={`mailto:${settings.email}`} /></div><div className="mt-8 flex gap-3"><a href={whatsappUrl('Hello AKAREB BREEDERS LTD. I would like to make an enquiry.')} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full bg-[#237346] px-5 py-3 text-sm font-bold text-white hover:bg-[#1a5a36]"><MessageCircle size={17} /> WhatsApp</a><a href={`tel:${settings.phone_primary.replace(/ /g, '')}`} className="flex items-center gap-2 rounded-full border border-[#2b211b]/15 px-5 py-3 text-sm font-bold text-[#2b211b] hover:border-[#237346] hover:text-[#237346]"><Phone size={17} /> Call us</a></div></div><form onSubmit={handleContactSubmit} className="rounded-[2rem] bg-[#f2eee7] p-6 sm:p-9"><div className="flex items-center justify-between"><div><h3 className="font-display text-2xl font-bold">Send an enquiry</h3><p className="mt-1 text-sm text-[#8b8179]">We’ll get back to you as soon as possible.</p></div><div className="rounded-full bg-white p-3 text-[#237346]"><Mail size={20} /></div></div><div className="mt-8 grid gap-5 sm:grid-cols-2"><Input label="Your name" required value={contactForm.name} onChange={(value) => setContactForm({ ...contactForm, name: value })} /><Input label="Phone number" required value={contactForm.phone} onChange={(value) => setContactForm({ ...contactForm, phone: value })} /></div><div className="mt-5"><Input label="Email address (optional)" type="email" value={contactForm.email} onChange={(value) => setContactForm({ ...contactForm, email: value })} /></div><label className="mt-5 block text-sm font-semibold text-[#6c625b]"><span className="mb-2 block text-xs uppercase tracking-wider text-[#8b8179]">How can we help?</span><textarea required rows={5} value={contactForm.message} onChange={(event) => setContactForm({ ...contactForm, message: event.target.value })} className="w-full resize-none rounded-xl border border-[#2b211b]/10 bg-white px-4 py-3 outline-none transition focus:border-[#237346]" placeholder="Tell us what you are looking for..." /></label><button type="submit" className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#2b211b] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#402f24]"><ArrowRight size={17} /> Send my enquiry</button>{contactStatus && <p className="mt-4 flex items-start gap-2 text-sm font-semibold text-[#237346]"><CircleCheck size={17} className="mt-0.5 shrink-0" /> {contactStatus}</p>}</form></div></section>

        <section className="border-y border-[#2b211b]/10 bg-white"><div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:grid-cols-[1fr_auto] sm:items-center lg:px-8"><div><div className="flex items-center gap-3"><Quote size={23} className="text-[#d3a33f]" /><p className="font-display text-xl font-bold">“The best farms begin with the right foundation.”</p></div><p className="mt-2 pl-9 text-sm text-[#8b8179]">Quality breeds, good information and patient work.</p></div><div className="flex items-center gap-4 text-sm font-semibold text-[#6c625b]"><span className="h-2 w-2 rounded-full bg-[#237346]" /> Proudly serving Soroti City and beyond</div></div></section>
      </main>

      <footer className="bg-[#2b211b] text-white"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_.7fr_.7fr] lg:px-8"><div><a href="#home" className="flex items-center gap-3"><BrandMark /><div><p className="font-display text-lg font-bold leading-none">AKAREB</p><p className="mt-1 text-[9px] font-bold uppercase tracking-[0.22em] text-[#d3a33f]">Breeders Ltd.</p></div></a><p className="mt-5 max-w-sm text-sm leading-7 text-white/55">Where quality hatches and thrives. Integrated agriculture rooted in responsible breeding and practical impact.</p></div><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d3a33f]">Explore</p><div className="mt-5 flex flex-col gap-3 text-sm text-white/65"><a href="#about" className="hover:text-white">About us</a><a href="#products" className="hover:text-white">Products & services</a><a href="#goats" className="hover:text-white">Goat marketplace</a><a href="#internships" className="hover:text-white">Internships</a></div></div><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d3a33f]">Contact</p><div className="mt-5 flex flex-col gap-3 text-sm text-white/65"><a href={`tel:${settings.phone_primary.replace(/ /g, '')}`} className="hover:text-white">{settings.phone_primary}</a><a href={`mailto:${settings.email}`} className="break-all hover:text-white">{settings.email}</a><p>{settings.location}</p></div></div></div><div className="border-t border-white/10 px-5 py-5 text-center text-xs text-white/40">© {new Date().getFullYear()} AKAREB BREEDERS LTD. · {settings.postal_address}</div></footer>

      {selectedGoat && <GoatModal goat={selectedGoat} onClose={() => setSelectedGoat(null)} />}
      {showAuth && <AuthModal mode={authMode} setMode={setAuthMode} email={authEmail} password={authPassword} setEmail={setAuthEmail} setPassword={setAuthPassword} message={authMessage} onSubmit={handleAuth} onClose={() => setShowAuth(false)} onOpenDashboard={() => { setShowAuth(false); setShowAdmin(true); }} isAdmin={isAdmin} />}
      {showAdmin && isAdmin && <AdminDashboard email={sessionEmail} onClose={() => setShowAdmin(false)} onSignOut={() => void handleSignOut()} onDataChanged={() => void loadPublicData()} />}
    </div>
  );
}

function BrandMark() { return <div className="h-11 w-11 overflow-hidden rounded-lg border-2 border-[#2b211b] bg-white shadow-sm"><img src="/logo copy.jpeg" alt="AKAREB logo" className="h-full w-full object-cover object-top" /></div>; }
function SectionKicker({ children, light = false }: { children: string; light?: boolean }) { return <p className={`text-xs font-bold uppercase tracking-[0.22em] ${light ? 'text-[#d3a33f]' : 'text-[#237346]'}`}>{children}</p>; }
function Stat({ value, label, detail }: { value: string; label: string; detail: string }) { return <div className="flex items-start gap-4 px-0 sm:px-7 first:sm:pl-0"><span className="font-display text-2xl font-bold text-[#d3a33f]">{value}</span><div><p className="font-bold">{label}</p><p className="mt-1 text-sm text-[#8b8179]">{detail}</p></div></div>; }
function ValueCard({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) { return <div className="rounded-2xl border border-[#2b211b]/10 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eaf5ee] text-[#237346]">{icon}</div><h3 className="mt-5 font-display text-xl font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#6c625b]">{text}</p></div>; }
function ServiceCard({ item, index }: { item: CatalogItem; index: number }) { return <a href="#contact" className="group overflow-hidden rounded-2xl bg-white transition hover:-translate-y-1 hover:shadow-xl"><div className="relative h-48 overflow-hidden"><img src={item.image_url} alt={item.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /><div className="absolute left-4 top-4 rounded-full bg-[#fbfaf7]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#237346]">0{index + 1} · {item.kind}</div></div><div className="p-5"><p className="text-xs font-semibold uppercase tracking-wider text-[#8b8179]">{item.category}</p><h3 className="mt-2 font-display text-2xl font-bold">{item.name}</h3><p className="mt-2 text-sm leading-6 text-[#6c625b]">{item.description}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#237346]">Learn more <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span></div></a>; }
function MiniFeature({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) { return <div className="flex flex-1 flex-col justify-end rounded-2xl border border-[#2b211b]/10 bg-[#f2eee7] p-7"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dcecdf] text-[#237346]">{icon}</div><h3 className="mt-10 font-display text-2xl font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#6c625b]">{text}</p></div>; }
function GoatCard({ goat, onSelect }: { goat: Goat; onSelect: () => void }) { return <article className="group overflow-hidden rounded-2xl bg-[#3b2d24] transition hover:-translate-y-1 hover:bg-[#49372b] hover:shadow-2xl"><button onClick={onSelect} className="block w-full text-left"><div className="relative h-64 overflow-hidden"><img src={goat.image_url} alt={`${goat.name}, ${goat.age_range}`} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /><div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#3b2d24] to-transparent" /><div className="absolute left-4 top-4 rounded-full bg-[#dcecdf] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#237346]">{goat.status}</div></div><div className="p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-[#d3a33f]">{goat.category}</p><h3 className="mt-2 font-display text-2xl font-bold">{goat.name}</h3></div><ArrowRight size={19} className="mt-1 text-white/40 transition group-hover:translate-x-1 group-hover:text-[#d3a33f]" /></div><div className="mt-4 grid grid-cols-2 gap-3 border-y border-white/10 py-3 text-xs text-white/55"><span><strong className="block text-white/85">Age</strong>{goat.age_range}</span><span><strong className="block text-white/85">Sex</strong>{goat.sex}</span></div><div className="mt-4 flex items-center justify-between"><p className="font-bold text-[#d3a33f]">{formatUgx(goat.price_ugx)}</p><span className="text-xs font-semibold text-white/60">View details</span></div></div></button></article>; }
function InternshipCard({ icon, title, price, details }: { icon: React.ReactNode; title: string; price: number; details: string }) { return <div className="rounded-2xl bg-white p-6 shadow-sm"><div className="flex items-center justify-between"><div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#eaf5ee] text-[#237346]">{icon}</div><span className="rounded-full bg-[#f2eee7] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8b8179]">Package</span></div><h3 className="mt-7 font-display text-2xl font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#6c625b]">{details}</p><p className="mt-6 font-display text-2xl font-bold text-[#237346]">{formatUgx(price)}</p></div>; }
function ContactLine({ icon, label, value, href }: { icon: React.ReactNode; label: string; value: string; href?: string }) { const content = <><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eaf5ee] text-[#237346]">{icon}</span><span><span className="block text-xs font-bold uppercase tracking-wider text-[#8b8179]">{label}</span><span className="mt-1 block text-sm font-semibold text-[#2b211b]">{value}</span></span></>; return href ? <a href={href} className="flex items-center gap-3 hover:text-[#237346]">{content}</a> : <div className="flex items-center gap-3">{content}</div>; }
function Input({ label, value, onChange, required = false, type = 'text' }: { label: string; value: string; onChange: (value: string) => void; required?: boolean; type?: string }) { return <label className="block text-sm font-semibold text-[#6c625b]"><span className="mb-2 block text-xs uppercase tracking-wider text-[#8b8179]">{label}</span><input required={required} type={type} value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-xl border border-[#2b211b]/10 bg-white px-4 py-3 outline-none transition focus:border-[#237346]" /></label>; }

function GoatModal({ goat, onClose }: { goat: Goat; onClose: () => void }) { return <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#241a14]/70 p-0 sm:items-center sm:p-6" onClick={onClose}><div className="animate-rise relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-[#fbfaf7] sm:rounded-3xl" onClick={(event) => event.stopPropagation()}><button onClick={onClose} className="absolute right-4 top-4 z-10 rounded-full bg-white/90 p-2 text-[#2b211b] shadow-sm" aria-label="Close goat details"><X size={18} /></button><div className="grid md:grid-cols-2"><div className="h-72 md:h-full"><img src={goat.image_url} alt={`${goat.name}, ${goat.age_range}`} className="h-full w-full object-cover" /></div><div className="p-7 sm:p-9"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#237346]">{goat.category}</p><h2 className="mt-3 font-display text-4xl font-bold">{goat.name}</h2><p className="mt-4 text-sm leading-7 text-[#6c625b]">{goat.description}</p><div className="mt-7 grid grid-cols-2 gap-3">{[['Age', goat.age_range], ['Sex', goat.sex], ['Status', goat.status], ['Pregnancy', goat.pregnancy_status || 'Not specified']].map(([label, value]) => <div key={label} className="rounded-xl bg-[#f2eee7] p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-[#8b8179]">{label}</p><p className="mt-1 text-sm font-semibold">{value}</p></div>)}</div><div className="mt-8 flex items-end justify-between gap-4 border-t border-[#2b211b]/10 pt-6"><div><p className="text-xs font-bold uppercase tracking-wider text-[#8b8179]">Listed price</p><p className="mt-1 font-display text-2xl font-bold text-[#237346]">{formatUgx(goat.price_ugx)}</p></div><a href={whatsappUrl(`Hello AKAREB BREEDERS LTD. I am interested in purchasing a ${goat.name.toLowerCase()} aged ${goat.age_range} listed at ${formatUgx(goat.price_ugx)}. Please provide more information about availability.`)} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full bg-[#237346] px-4 py-3 text-sm font-bold text-white hover:bg-[#1a5a36]"><MessageCircle size={16} /> Enquire</a></div></div></div></div></div>; }

function AuthModal({ mode, setMode, email, password, setEmail, setPassword, message, onSubmit, onClose, onOpenDashboard, isAdmin }: { mode: 'signin' | 'signup'; setMode: (mode: 'signin' | 'signup') => void; email: string; password: string; setEmail: (value: string) => void; setPassword: (value: string) => void; message: string; onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>; onClose: () => void; onOpenDashboard: () => void; isAdmin: boolean }) { return <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#241a14]/70 p-5" onClick={onClose}><div className="relative w-full max-w-md rounded-3xl bg-[#fbfaf7] p-7 shadow-2xl sm:p-9" onClick={(event) => event.stopPropagation()}><button onClick={onClose} className="absolute right-4 top-4 rounded-full p-2 text-[#6c625b] hover:bg-[#f2eee7]" aria-label="Close administrator access"><X size={18} /></button><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2b211b] text-[#d3a33f]"><ShieldIcon /></div><p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#237346]">Administrator access</p><h2 className="mt-2 font-display text-3xl font-bold">{isAdmin ? 'Welcome back.' : mode === 'signin' ? 'Sign in to continue.' : 'Create your account.'}</h2>{isAdmin ? <><p className="mt-3 text-sm leading-6 text-[#6c625b]">Your account is ready to manage the AKAREB marketplace, enquiries and company details.</p><button onClick={onOpenDashboard} className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-[#237346] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#1a5a36]">Open administrator area <ArrowRight size={16} /></button></> : <form onSubmit={onSubmit} className="mt-7 space-y-5"><Input label="Email address" required type="email" value={email} onChange={setEmail} /><Input label="Password" required type="password" value={password} onChange={setPassword} /><button type="submit" className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2b211b] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#402f24]">{mode === 'signin' ? 'Sign in' : 'Create account'} <ArrowRight size={16} /></button>{message && <p className="text-sm font-semibold text-[#237346]">{message}</p>}<button type="button" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); }} className="w-full text-center text-sm font-semibold text-[#237346] hover:underline">{mode === 'signin' ? 'Need the first admin account? Create one' : 'Already have an account? Sign in'}</button></form>}</div></div>; }
function ShieldIcon() { return <CircleCheck size={23} />; }

export default App;
