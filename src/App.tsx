import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BedDouble,
  BookOpen,
  Check,
  CircleCheck,
  Leaf,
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
import { goatTerminology, images } from '@/lib/data';
import { addInquiry, loadCatalogItems, loadGoats, loadSettings } from '@/lib/store';
import type { CatalogItem, Goat, SiteSettings } from '@/lib/types';
import { formatUgx, goatEnquiryMessage, productEnquiryMessage, whatsappUrl } from '@/lib/whatsapp';

const heroImage = images.heroBoerGoats;
const poultryImage = images.poultry;
const visibleGoats = (list: Goat[]): Goat[] =>
  list.filter((goat) => goat.is_available).sort((a, b) => Number(b.featured) - Number(a.featured));

function App() {
  const [goats, setGoats] = useState<Goat[]>(() => visibleGoats(loadGoats()));
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>(() => loadCatalogItems().filter((item) => item.is_published));
  const [settings, setSettings] = useState<SiteSettings>(() => loadSettings());
  const [activeCategory, setActiveCategory] = useState('All goats');
  const [selectedGoat, setSelectedGoat] = useState<Goat | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [contactStatus, setContactStatus] = useState('');
  const [contactForm, setContactForm] = useState({ name: '', phone: '', email: '', message: '' });

  const reloadLocalData = (): void => {
    setGoats(visibleGoats(loadGoats()));
    setCatalogItems(loadCatalogItems().filter((item) => item.is_published));
    setSettings(loadSettings());
  };

  const openAdmin = (): void => {
    setShowAdmin(true);
  };

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const message = [
      `Hello AKAREB BREEDERS LTD. I would like to make an enquiry.`,
      '',
      `Name: ${contactForm.name}`,
      `Phone: ${contactForm.phone}`,
      ...(contactForm.email ? [`Email: ${contactForm.email}`] : []),
      '',
      contactForm.message,
    ].join('\n');
    addInquiry({
      name: contactForm.name,
      phone: contactForm.phone,
      email: contactForm.email || null,
      message: contactForm.message,
      source: 'contact_form',
    });
    window.open(whatsappUrl(message), '_blank', 'noopener,noreferrer');
    setContactForm({ name: '', phone: '', email: '', message: '' });
    setContactStatus('Thank you. WhatsApp should open with your enquiry ready to send — it is also saved on this device.');
  };

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'About Us', href: '#about' },
    { label: 'Our Products', href: '#products' },
    { label: 'Goat Sales', href: '#goats' },
    { label: 'Poultry', href: '#products' },
    { label: 'Fisheries', href: '#products' },
    { label: 'Pastures', href: '#products' },
    { label: 'Consultancy', href: '#products' },
    { label: 'Internships', href: '#internships' },
    { label: 'Contact', href: '#contact' },
  ];

  const categories = useMemo(() => ['All goats', ...Array.from(new Set(goats.map((goat) => goat.category)))], [goats]);
  const filteredGoats = activeCategory === 'All goats' ? goats : goats.filter((goat) => goat.category === activeCategory);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#fbfaf7] text-[#2b211b]">

      <main>
        <section id="home" className="relative isolate flex min-h-[94svh] flex-col overflow-hidden bg-[#14291D] text-white lg:min-h-[88vh]">
          <img src={heroImage} alt="Healthy Boer goats grazing on a green pasture at AKAREB BREEDERS LTD" className="hero-zoom absolute inset-0 -z-10 h-full w-full object-cover object-[72%_center] lg:object-center" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#14291D]/95 via-[#14291D]/70 to-[#14291D]/20" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#14291D]/85 via-transparent to-[#14291D]/45" />
          <header className="relative z-20">
            <div className="mx-auto flex w-full max-w-[92rem] items-center justify-between gap-4 px-5 py-4 lg:px-8">
              <a href="#home" className="flex min-w-0 items-center gap-3" onClick={() => setMobileMenuOpen(false)}><BrandMark /><span className="min-w-0"><span className="block font-display text-lg font-bold leading-none tracking-tight text-white sm:text-xl">AKAREB</span><span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.22em] text-[#C6A15B]">Breeders Ltd.</span></span></a>
              <nav className="hidden items-center gap-4 lg:flex" aria-label="Primary">{navLinks.map((link) => <a key={link.label} href={link.href} className="whitespace-nowrap text-[12px] font-semibold tracking-wide text-[#F8F6F0]/80 transition hover:text-[#C6A15B]">{link.label}</a>)}</nav>
              <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                <a href={whatsappUrl('Hello AKAREB BREEDERS LTD. I would like to make an enquiry.')} target="_blank" rel="noreferrer" className="hidden items-center gap-2 rounded-full bg-[#C6A15B] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#14291D] transition hover:bg-[#dcbd85] sm:inline-flex"><MessageCircle size={15} /> WhatsApp Enquiry</a>
                <button onClick={openAdmin} className="hidden rounded-full border border-white/25 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-[#F8F6F0]/80 transition hover:border-[#C6A15B] hover:text-white md:block">Manage</button>
                <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="rounded-full border border-white/20 bg-white/10 p-2.5 text-white backdrop-blur transition hover:bg-white/20 lg:hidden" aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileMenuOpen}>{mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}</button>
              </div>
            </div>
            {mobileMenuOpen && <nav className="absolute inset-x-4 top-full z-30 max-h-[72svh] overflow-y-auto rounded-2xl border border-white/15 bg-[#14291D]/95 p-3 shadow-2xl backdrop-blur-xl sm:inset-x-5 lg:hidden" aria-label="Mobile"><div className="flex flex-col">{navLinks.map((link) => <a key={link.label} href={link.href} onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-3 py-3 text-sm font-semibold text-[#F8F6F0]/85 transition hover:bg-white/10 hover:text-white">{link.label}</a>)}<a href={whatsappUrl('Hello AKAREB BREEDERS LTD. I would like to make an enquiry.')} target="_blank" rel="noreferrer" className="mt-2 flex items-center justify-center gap-2 rounded-full bg-[#C6A15B] px-4 py-3 text-sm font-bold text-[#14291D]"><MessageCircle size={16} /> WhatsApp Enquiry</a><button onClick={() => { setMobileMenuOpen(false); openAdmin(); }} className="mt-2 flex items-center justify-center gap-2 rounded-full border border-white/25 px-4 py-3 text-sm font-semibold text-white">Manage this website <ArrowRight size={15} /></button></div></nav>}
          </header>
          <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 pb-16 pt-14 sm:pb-20 lg:px-8 lg:pb-24 lg:pt-20">
            <div className="max-w-2xl">
              <p className="animate-rise flex items-center gap-3 text-[#C6A15B]"><span className="h-px w-10 shrink-0 bg-[#C6A15B] sm:w-12" /><span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#F8F6F0]/90 sm:text-xs">AKAREB BREEDERS LTD | QUALITY LIVESTOCK & AGRICULTURE</span></p>
              <h1 className="animate-rise mt-6 font-display text-[2.6rem] font-bold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl" style={{ animationDelay: '120ms' }}>Building <span className="text-[#C6A15B]">Quality Livestock.</span><br />Growing <span className="italic text-[#C6A15B]">Sustainable Agriculture.</span></h1>
              <p className="animate-rise mt-6 max-w-xl text-base leading-8 text-white/80 sm:text-lg sm:leading-9" style={{ animationDelay: '240ms' }}>Discover quality Boer goats, superior livestock breeding, poultry, fisheries and sustainable agricultural solutions. We are committed to empowering farmers through quality genetics, innovation and practical agricultural excellence.</p>
              <div className="animate-rise mt-9 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: '360ms' }}>
                <a href="#goats" className="group inline-flex items-center justify-center gap-3 rounded-full bg-[#C6A15B] px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-[#14291D] shadow-lg shadow-black/20 transition hover:bg-[#dcbd85]">Explore Our Goats <ArrowRight size={16} className="transition group-hover:translate-x-1" /></a>
                <a href="#contact" className="inline-flex items-center justify-center gap-3 rounded-full border border-[#F8F6F0]/40 bg-white/5 px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-white backdrop-blur transition hover:border-[#F8F6F0] hover:bg-white/10">Contact Our Team</a>
              </div>
              <ul className="animate-rise mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/15 pt-6 text-sm font-semibold text-[#F8F6F0]/85" style={{ animationDelay: '480ms' }}>
                <li className="flex items-center gap-2.5"><Award size={17} className="text-[#C6A15B]" /> Quality Livestock Breeding</li>
                <li className="flex items-center gap-2.5"><Sprout size={17} className="text-[#C6A15B]" /> Sustainable Agriculture</li>
                <li className="flex items-center gap-2.5"><Users size={17} className="text-[#C6A15B]" /> Farmer Empowerment</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="border-b border-[#2b211b]/10 bg-white"><div className="mx-auto grid max-w-7xl divide-y divide-[#2b211b]/10 px-5 py-7 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-8"><Stat value="01" label="Quality breeding" detail="Selected livestock & inputs" /><Stat value="02" label="Integrated farming" detail="From feed to farm planning" /><Stat value="03" label="Local expertise" detail="Rooted in Soroti City" /></div></section>

        <section id="about" className="mx-auto max-w-7xl px-5 pt-16 pb-20 sm:pt-20 sm:pb-28 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-[.82fr_1.18fr] lg:items-start">
            <div>
              <p className="text-lg sm:text-xl lg:text-2xl font-bold uppercase tracking-[0.22em] text-[#237346]">OUR STORY</p>
              <h2 className="mt-3 max-w-lg font-display text-3xl font-bold leading-tight tracking-tight text-[#2b211b] sm:text-4xl lg:text-5xl">
                Growing a better future, one farm at a time.
              </h2>
              <p className="mt-6 max-w-xl text-base leading-8 text-[#6c625b]">
                AKAREB BREEDERS LTD is an agricultural enterprise in Obilai, Omodoi, bringing together responsible
                Boer goat breeding, poultry, fish and black soldier fly farming, premium pastures and practical
                consultancy.
              </p>
              <p className="mt-4 max-w-xl text-base leading-8 text-[#6c625b]">
                We partner with farmers, young entrepreneurs and institutions who want to turn good agricultural ideas
                into climate Smart sustainable businesses.
              </p>
              <a
                href="#contact"
                className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-[#237346] hover:text-[#1a5a36]"
              >
                Talk to the farm team <ArrowRight size={16} />
              </a>
            </div>
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <CoreValueCard
                  icon={<TrendingUp size={28} />}
                  iconBg="bg-[#237346]"
                  iconColor="text-white"
                  title="Our mission"
                  text="To be a centre of excellence for superior livestock and crop genetics, empowering youth and rural communities through sustainable breeding and reliable markets."
                />
                <CoreValueCard
                  icon={<Sprout size={28} />}
                  iconBg="bg-[#d3a33f]"
                  iconColor="text-[#14291D]"
                  title="Our vision"
                  text="To build a thriving, integrated agri-enterprise renowned for quality breeding, sustainable farming and fresh, hygienically packaged produce."
                />
              </div>
              <div>
                <p className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold leading-tight tracking-tight text-[#237346]">OUR CORE VALUES</p>
                <div className="mt-6 grid gap-5 sm:grid-cols-3">
                  <CoreValueCard
                    icon={<Award size={28} />}
                    iconBg="bg-[#237346]"
                    iconColor="text-white"
                    title="Superior Breed Quality & Innovation"
                    text="Committed to sourcing, developing, and supplying the best-quality animal breeds (Boer goats, poultry, fish) and high-yielding plant/pasture varieties to boost agricultural productivity."
                  />
                  <CoreValueCard
                    icon={<Users size={28} />}
                    iconBg="bg-[#d3a33f]"
                    iconColor="text-[#14291D]"
                    title="Inclusive Community & Youth Empowerment"
                    text="Driving enterprise creation, job opportunities, and assets access for youth, women, and local farming families to uplift livelihoods across Teso and beyond."
                  />
                  <CoreValueCard
                    icon={<Leaf size={28} />}
                    iconBg="bg-[#0f766e]"
                    iconColor="text-white"
                    title="Sustainability & Circular Farming"
                    text="Achieving full farm integration through eco-friendly practices such as black soldier fly waste conversion and optimized feed production to reduce cost and promote environmental stewardship."
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="products" className="bg-[#f2eee7] py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold uppercase tracking-[0.22em] text-[#237346]">What we do</p>
                <h2 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-[#2b211b] sm:text-4xl lg:text-5xl">
                  Solutions that move farms forward.
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-7 text-[#6c625b]">
                One trusted partner for the animals, inputs and insight behind a productive farm.
              </p>
            </div>
            <div className="mt-12">
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {catalogItems.slice(0, 4).map((item, index) => (
                  <ServiceCard key={item.id} item={item} index={index} />
                ))}
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:col-start-2 lg:col-end-5">
                {catalogItems.slice(4, 7).map((item, index) => (
                  <ServiceCard key={item.id} item={item} index={index + 4} />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8"><div className="grid gap-5 lg:grid-cols-[1.3fr_.7fr]"><div className="group relative min-h-[380px] overflow-hidden rounded-[2rem] bg-[#2b211b] text-white"><img src={poultryImage} alt="Poultry on a farm" className="absolute inset-0 h-full w-full object-cover opacity-55 transition duration-700 group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-[#2b211b] via-[#2b211b]/30 to-transparent" /><div className="relative flex min-h-[380px] flex-col justify-end p-7 sm:p-10"><p className="text-xs font-bold uppercase tracking-[0.22em] text-[#d3a33f]">A farm built for impact</p><h3 className="mt-3 max-w-xl font-display text-3xl font-bold sm:text-4xl">Better genetics. Better practices. Better returns.</h3><p className="mt-4 max-w-lg text-sm leading-7 text-white/75">Our integrated approach connects responsible breeding with the everyday realities of feeding, managing and growing a successful enterprise.</p></div></div><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1"><MiniFeature icon={<Tractor size={20} />} title="Farm planning" text="Clear, practical steps from idea to operation." /><MiniFeature icon={<BookOpen size={20} />} title="Knowledge that travels" text="Hands-on guidance for confident decisions." /></div></div></section>

        <section id="goats" className="bg-[#2b211b] py-20 text-white sm:py-28"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end"><div><SectionKicker light>Goat marketplace</SectionKicker><h2 className="mt-4 max-w-2xl font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Find the right start for your herd.</h2><p className="mt-5 max-w-xl text-base leading-8 text-white/65">Browse selected Boer goats by category. Availability changes as the farm grows, so enquire for the most current details.</p></div><a href={whatsappUrl('Hello AKAREB BREEDERS LTD. I would like to enquire about available Boer goats.')} target="_blank" rel="noreferrer" className="flex w-fit items-center gap-2 rounded-full bg-[#d3a33f] px-5 py-3 text-sm font-bold text-[#2b211b] hover:bg-[#edc86d]"><MessageCircle size={17} /> Ask about availability</a></div><div className="mt-10 flex gap-2 overflow-x-auto pb-2">{categories.map((category) => <button key={category} onClick={() => setActiveCategory(category)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${activeCategory === category ? 'bg-white text-[#2b211b]' : 'border border-white/20 text-white/65 hover:border-white/50 hover:text-white'}`}>{category}</button>)}</div><div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{filteredGoats.map((goat) => <GoatCard key={goat.id} goat={goat} onSelect={() => setSelectedGoat(goat)} />)}</div>{filteredGoats.length === 0 && <div className="rounded-2xl border border-dashed border-white/20 p-8 text-center text-white/60">No goats are currently listed in this category. Contact the farm team for upcoming stock.</div>}</div></section>

        <section className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8"><div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:items-start"><div><SectionKicker>Know your goats</SectionKicker><h2 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">The right name helps you choose well.</h2><p className="mt-6 text-base leading-8 text-[#6c625b]">Whether you are beginning a herd or strengthening one, understanding the language of livestock makes every conversation clearer.</p></div><div className="grid gap-3 sm:grid-cols-2">{goatTerminology.map(([term, meaning]) => <div key={term} className="flex gap-4 rounded-2xl border border-[#2b211b]/10 bg-white p-5"><div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#eaf5ee] text-[#237346]"><Check size={15} /></div><div><p className="font-display text-lg font-bold">{term}</p><p className="mt-1 text-sm leading-6 text-[#6c625b]">{meaning}</p></div></div>)}</div></div></section>

        <section id="internships" className="bg-[#dcecdf] py-20 sm:py-28"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="grid gap-12 lg:grid-cols-[.9fr_1.1fr] lg:items-center"><div><SectionKicker>Learn by doing</SectionKicker><h2 className="mt-4 max-w-xl font-display text-4xl font-bold leading-tight sm:text-5xl">Start your agricultural journey here.</h2><p className="mt-6 max-w-xl text-base leading-8 text-[#496051]">We welcome passionate and creative interns who want practical experience in livestock, poultry, fisheries, pastures and sustainable farm enterprise.</p><a href={whatsappUrl('Hello AKAREB BREEDERS LTD. I am interested in an internship opportunity. Please share the next steps.')} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#237346] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#1a5a36]"><MessageCircle size={17} /> Enquire about internships</a></div><div className="grid gap-4 sm:grid-cols-2"><InternshipCard icon={<BookOpen size={21} />} title="Training only" price={settings.internship_without_accommodation_ugx} details="Structured practical training without accommodation." /><InternshipCard icon={<BedDouble size={21} />} title="Full placement" price={settings.internship_with_accommodation_ugx} details="Training, accommodation and meals included." /></div></div></div></section>

        <section id="contact" className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8"><div className="grid gap-12 lg:grid-cols-[.82fr_1.18fr]"><div><SectionKicker>Come say hello</SectionKicker><h2 className="mt-4 max-w-lg font-display text-4xl font-bold leading-tight sm:text-5xl">Let’s grow something good.</h2><p className="mt-6 max-w-md text-base leading-8 text-[#6c625b]">Questions about goats, farm inputs, consultancy or internships? Our team is ready to help you take the next step.</p><div className="mt-8 space-y-4"><ContactLine icon={<MapPin size={18} />} label="Visit us" value={settings.location} /><ContactLine icon={<Phone size={18} />} label="Call the farm" value={settings.phone_primary} href={`tel:${settings.phone_primary.replace(/ /g, '')}`} /><ContactLine icon={<Mail size={18} />} label="Email" value={settings.email} href={`mailto:${settings.email}`} /></div><div className="mt-8 flex gap-3"><a href={whatsappUrl('Hello AKAREB BREEDERS LTD. I would like to make an enquiry.')} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full bg-[#237346] px-5 py-3 text-sm font-bold text-white hover:bg-[#1a5a36]"><MessageCircle size={17} /> WhatsApp</a><a href={`tel:${settings.phone_primary.replace(/ /g, '')}`} className="flex items-center gap-2 rounded-full border border-[#2b211b]/15 px-5 py-3 text-sm font-bold text-[#2b211b] hover:border-[#237346] hover:text-[#237346]"><Phone size={17} /> Call us</a></div></div><form onSubmit={handleContactSubmit} className="rounded-[2rem] bg-[#f2eee7] p-6 sm:p-9"><div className="flex items-center justify-between"><div><h3 className="font-display text-2xl font-bold">Send an enquiry</h3><p className="mt-1 text-sm text-[#8b8179]">We’ll get back to you as soon as possible.</p></div><div className="rounded-full bg-white p-3 text-[#237346]"><Mail size={20} /></div></div><div className="mt-8 grid gap-5 sm:grid-cols-2"><Input label="Your name" required value={contactForm.name} onChange={(value) => setContactForm({ ...contactForm, name: value })} /><Input label="Phone number" required value={contactForm.phone} onChange={(value) => setContactForm({ ...contactForm, phone: value })} /></div><div className="mt-5"><Input label="Email address (optional)" type="email" value={contactForm.email} onChange={(value) => setContactForm({ ...contactForm, email: value })} /></div><label className="mt-5 block text-sm font-semibold text-[#6c625b]"><span className="mb-2 block text-xs uppercase tracking-wider text-[#8b8179]">How can we help?</span><textarea required rows={5} value={contactForm.message} onChange={(event) => setContactForm({ ...contactForm, message: event.target.value })} className="w-full resize-none rounded-xl border border-[#2b211b]/10 bg-white px-4 py-3 outline-none transition focus:border-[#237346]" placeholder="Tell us what you are looking for..." /></label><button type="submit" className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#2b211b] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#402f24]"><ArrowRight size={17} /> Send my enquiry</button>{contactStatus && <p className="mt-4 flex items-start gap-2 text-sm font-semibold text-[#237346]"><CircleCheck size={17} className="mt-0.5 shrink-0" /> {contactStatus}</p>}</form></div></section>

        <section className="border-y border-[#2b211b]/10 bg-white"><div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:grid-cols-[1fr_auto] sm:items-center lg:px-8"><div><div className="flex items-center gap-3"><Quote size={23} className="text-[#d3a33f]" /><p className="font-display text-xl font-bold">“The best farms begin with the right foundation.”</p></div><p className="mt-2 pl-9 text-sm text-[#8b8179]">Quality breeds, good information and patient work.</p></div><div className="flex items-center gap-4 text-sm font-semibold text-[#6c625b]"><span className="h-2 w-2 rounded-full bg-[#237346]" /> Proudly serving Soroti City and beyond</div></div></section>
      </main>

      <footer className="bg-[#2b211b] text-white"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_.7fr_.7fr] lg:px-8"><div><a href="#home" className="flex items-center gap-3"><BrandMark /><div><p className="font-display text-lg font-bold leading-none">AKAREB</p><p className="mt-1 text-[9px] font-bold uppercase tracking-[0.22em] text-[#d3a33f]">Breeders Ltd.</p></div></a><p className="mt-5 max-w-sm text-sm leading-7 text-white/55">Where quality hatches and thrives. Integrated agriculture rooted in responsible breeding and practical impact.</p></div><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d3a33f]">Explore</p><div className="mt-5 flex flex-col gap-3 text-sm text-white/65"><a href="#about" className="hover:text-white">About us</a><a href="#products" className="hover:text-white">Products & services</a><a href="#goats" className="hover:text-white">Goat marketplace</a><a href="#internships" className="hover:text-white">Internships</a></div></div><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d3a33f]">Contact</p><div className="mt-5 flex flex-col gap-3 text-sm text-white/65"><a href={`tel:${settings.phone_primary.replace(/ /g, '')}`} className="hover:text-white">{settings.phone_primary}</a><a href={`mailto:${settings.email}`} className="break-all hover:text-white">{settings.email}</a><p>{settings.location}</p></div></div></div><div className="border-t border-white/10 px-5 py-5 text-center text-xs text-white/40">© {new Date().getFullYear()} AKAREB BREEDERS LTD. · {settings.postal_address}</div></footer>

      {selectedGoat && <GoatModal goat={selectedGoat} onClose={() => setSelectedGoat(null)} />}
      {showAdmin && <AdminDashboard onClose={() => setShowAdmin(false)} onDataChanged={reloadLocalData} />}
    </div>
  );
}

function BrandMark() { return <div className="h-11 w-11 overflow-hidden rounded-lg border-2 border-[#2b211b] bg-white shadow-sm"><img src="/logo%20copy.jpeg" alt="AKAREB logo" className="h-full w-full object-cover object-top" /></div>; }
function SectionKicker({ children, light = false }: { children: string; light?: boolean }) { return <p className={`text-xs font-bold uppercase tracking-[0.22em] ${light ? 'text-[#d3a33f]' : 'text-[#237346]'}`}>{children}</p>; }
function Stat({ value, label, detail }: { value: string; label: string; detail: string }) { return <div className="flex items-start gap-4 px-0 sm:px-7 first:sm:pl-0"><span className="font-display text-2xl font-bold text-[#d3a33f]">{value}</span><div><p className="font-bold">{label}</p><p className="mt-1 text-sm text-[#8b8179]">{detail}</p></div></div>; }
function CoreValueCard({ icon, iconBg, iconColor, title, text }: { icon: React.ReactNode; iconBg: string; iconColor: string; title: string; text: string }) { return <div className="rounded-2xl border border-[#2b211b]/10 bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl"><div className={`flex h-14 w-14 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}>{icon}</div><h3 className="mt-5 font-display text-lg font-bold text-[#2b211b]">{title}</h3><p className="mt-3 text-sm leading-7 text-[#6c625b]">{text}</p></div>; }
function ServiceCard({ item, index }: { item: CatalogItem; index: number }) { return <article className="group overflow-hidden rounded-2xl bg-white transition hover:-translate-y-1 hover:shadow-xl"><a href="#contact" className="block"><div className="relative h-48 overflow-hidden"><img src={item.image_url} alt={item.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /><div className="absolute left-4 top-4 rounded-full bg-[#fbfaf7]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#237346]">0{index + 1} · {item.kind}</div></div><div className="p-5 pb-0"><p className="text-xs font-semibold uppercase tracking-wider text-[#8b8179]">{item.category}</p><h3 className="mt-2 font-display text-2xl font-bold">{item.name}</h3><p className="mt-2 text-sm leading-6 text-[#6c625b]">{item.description}</p></div></a><div className="flex items-center justify-between px-5 pb-5 pt-4"><a href="#contact" className="inline-flex items-center gap-2 text-sm font-bold text-[#237346]">Learn more <ArrowRight size={15} className="transition group-hover:translate-x-1" /></a><a href={whatsappUrl(productEnquiryMessage(item))} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#237346] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#1a5a36]"><MessageCircle size={13} /> Enquire</a></div></article>; }
function MiniFeature({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) { return <div className="flex flex-1 flex-col justify-end rounded-2xl border border-[#2b211b]/10 bg-[#f2eee7] p-7"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dcecdf] text-[#237346]">{icon}</div><h3 className="mt-10 font-display text-2xl font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#6c625b]">{text}</p></div>; }
function GoatCard({ goat, onSelect }: { goat: Goat; onSelect: () => void }) { return <article className="group overflow-hidden rounded-2xl bg-[#3b2d24] transition hover:-translate-y-1 hover:bg-[#49372b] hover:shadow-2xl"><button onClick={onSelect} className="block w-full text-left"><div className="relative h-64 overflow-hidden"><img src={goat.image_url} alt={`${goat.name}, ${goat.age_range}`} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /><div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#3b2d24] to-transparent" /><div className="absolute left-4 top-4 rounded-full bg-[#dcecdf] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#237346]">{goat.status}</div></div><div className="p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-[#d3a33f]">{goat.category}</p><h3 className="mt-2 font-display text-2xl font-bold">{goat.name}</h3></div><ArrowRight size={19} className="mt-1 text-white/40 transition group-hover:translate-x-1 group-hover:text-[#d3a33f]" /></div><div className="mt-4 grid grid-cols-2 gap-3 border-y border-white/10 py-3 text-xs text-white/55"><span><strong className="block text-white/85">Age</strong>{goat.age_range}</span><span><strong className="block text-white/85">Sex</strong>{goat.sex}</span></div><div className="mt-4 flex items-center justify-between"><p className="font-bold text-[#d3a33f]">{formatUgx(goat.price_ugx)}</p><span className="text-xs font-semibold text-white/60">View details</span></div></div></button></article>; }
function InternshipCard({ icon, title, price, details }: { icon: React.ReactNode; title: string; price: number; details: string }) { return <div className="rounded-2xl bg-white p-6 shadow-sm"><div className="flex items-center justify-between"><div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#eaf5ee] text-[#237346]">{icon}</div><span className="rounded-full bg-[#f2eee7] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8b8179]">Package</span></div><h3 className="mt-7 font-display text-2xl font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#6c625b]">{details}</p><p className="mt-6 font-display text-2xl font-bold text-[#237346]">{formatUgx(price)}</p></div>; }
function ContactLine({ icon, label, value, href }: { icon: React.ReactNode; label: string; value: string; href?: string }) { const content = <><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eaf5ee] text-[#237346]">{icon}</span><span><span className="block text-xs font-bold uppercase tracking-wider text-[#8b8179]">{label}</span><span className="mt-1 block text-sm font-semibold text-[#2b211b]">{value}</span></span></>; return href ? <a href={href} className="flex items-center gap-3 hover:text-[#237346]">{content}</a> : <div className="flex items-center gap-3">{content}</div>; }
function Input({ label, value, onChange, required = false, type = 'text' }: { label: string; value: string; onChange: (value: string) => void; required?: boolean; type?: string }) { return <label className="block text-sm font-semibold text-[#6c625b]"><span className="mb-2 block text-xs uppercase tracking-wider text-[#8b8179]">{label}</span><input required={required} type={type} value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-xl border border-[#2b211b]/10 bg-white px-4 py-3 outline-none transition focus:border-[#237346]" /></label>; }

function GoatModal({ goat, onClose }: { goat: Goat; onClose: () => void }) { return <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#241a14]/70 p-0 sm:items-center sm:p-6" onClick={onClose}><div className="animate-rise relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-[#fbfaf7] sm:rounded-3xl" onClick={(event) => event.stopPropagation()}><button onClick={onClose} className="absolute right-4 top-4 z-10 rounded-full bg-white/90 p-2 text-[#2b211b] shadow-sm" aria-label="Close goat details"><X size={18} /></button><div className="grid md:grid-cols-2"><div className="h-72 md:h-full"><img src={goat.image_url} alt={`${goat.name}, ${goat.age_range}`} className="h-full w-full object-cover" /></div><div className="p-7 sm:p-9"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#237346]">{goat.category}</p><h2 className="mt-3 font-display text-4xl font-bold">{goat.name}</h2><p className="mt-4 text-sm leading-7 text-[#6c625b]">{goat.description}</p><div className="mt-7 grid grid-cols-2 gap-3">{[['Age', goat.age_range], ['Sex', goat.sex], ['Status', goat.status], ['Pregnancy', goat.pregnancy_status || 'Not specified']].map(([label, value]) => <div key={label} className="rounded-xl bg-[#f2eee7] p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-[#8b8179]">{label}</p><p className="mt-1 text-sm font-semibold">{value}</p></div>)}</div><div className="mt-8 flex items-end justify-between gap-4 border-t border-[#2b211b]/10 pt-6"><div><p className="text-xs font-bold uppercase tracking-wider text-[#8b8179]">Listed price</p><p className="mt-1 font-display text-2xl font-bold text-[#237346]">{formatUgx(goat.price_ugx)}</p></div><a href={whatsappUrl(goatEnquiryMessage(goat))} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full bg-[#237346] px-4 py-3 text-sm font-bold text-white hover:bg-[#1a5a36]"><MessageCircle size={16} /> Enquire</a></div></div></div></div></div>; }


export default App;
