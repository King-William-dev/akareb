import { FormEvent, useEffect, useState } from 'react';
import {
  CircleAlert,
  Eye,
  EyeOff,
  LayoutDashboard,
  Leaf,
  LogOut,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Settings2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { CatalogItem, Goat, Inquiry, SiteSettings } from '@/lib/types';

type AdminDashboardProps = {
  email: string;
  onClose: () => void;
  onSignOut: () => void;
  onDataChanged: () => void;
};

type GoatDraft = Omit<Goat, 'id' | 'created_at'>;
type ItemDraft = Omit<CatalogItem, 'id' | 'created_at'>;

const blankGoat: GoatDraft = {
  slug: '', name: '', category: 'Kids', age_range: '', sex: 'Female', pregnancy_status: '', price_ugx: null,
  status: 'Available', description: '', image_url: '', is_available: true, featured: false,
};

const blankItem: ItemDraft = {
  name: '', kind: 'service', category: '', description: '', image_url: '', is_published: true,
};

function friendlyError(): string {
  return 'We could not save that change. Please try again.';
}

export default function AdminDashboard({ email, onClose, onSignOut, onDataChanged }: AdminDashboardProps) {
  const [tab, setTab] = useState<'goats' | 'items' | 'inquiries' | 'settings'>('goats');
  const [goats, setGoats] = useState<Goat[]>([]);
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [goatDraft, setGoatDraft] = useState<GoatDraft>(blankGoat);
  const [itemDraft, setItemDraft] = useState<ItemDraft>(blankItem);
  const [editingGoatId, setEditingGoatId] = useState<string | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAdminData = async (): Promise<void> => {
    setLoading(true);
    const [goatResult, itemResult, inquiryResult, settingsResult] = await Promise.all([
      supabase.from('goats').select('*').order('created_at', { ascending: false }),
      supabase.from('catalog_items').select('*').order('created_at', { ascending: false }),
      supabase.from('inquiries').select('*').order('created_at', { ascending: false }),
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    ]);
    if (goatResult.error || itemResult.error || inquiryResult.error || settingsResult.error) {
      setMessage(friendlyError());
    } else {
      setGoats(goatResult.data as Goat[]);
      setItems(itemResult.data as CatalogItem[]);
      setInquiries(inquiryResult.data as Inquiry[]);
      setSettings(settingsResult.data as SiteSettings);
      setMessage('');
    }
    setLoading(false);
  };

  useEffect(() => { void loadAdminData(); }, []);

  const notifySaved = (text: string): void => {
    setMessage(text);
    onDataChanged();
  };

  const handleGoatSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setMessage('');
    const payload = {
      ...goatDraft,
      slug: goatDraft.slug || `${goatDraft.name}-${goatDraft.age_range}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      price_ugx: goatDraft.price_ugx === null || Number.isNaN(Number(goatDraft.price_ugx)) ? null : Number(goatDraft.price_ugx),
      pregnancy_status: goatDraft.pregnancy_status || null,
    };
    const result = editingGoatId
      ? await supabase.from('goats').update(payload).eq('id', editingGoatId)
      : await supabase.from('goats').insert(payload);
    if (result.error) { setMessage(friendlyError()); return; }
    setGoatDraft(blankGoat);
    setEditingGoatId(null);
    notifySaved('Goat listing saved.');
    await loadAdminData();
  };

  const handleItemSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setMessage('');
    const result = editingItemId
      ? await supabase.from('catalog_items').update(itemDraft).eq('id', editingItemId)
      : await supabase.from('catalog_items').insert(itemDraft);
    if (result.error) { setMessage(friendlyError()); return; }
    setItemDraft(blankItem);
    setEditingItemId(null);
    notifySaved('Showcase item saved.');
    await loadAdminData();
  };

  const toggleGoat = async (goat: Goat): Promise<void> => {
    const result = await supabase.from('goats').update({ is_available: !goat.is_available, status: goat.is_available ? 'Currently unavailable' : 'Available' }).eq('id', goat.id);
    if (result.error) { setMessage(friendlyError()); return; }
    notifySaved(goat.is_available ? 'Listing hidden from the marketplace.' : 'Listing is live on the marketplace.');
    await loadAdminData();
  };

  const toggleItem = async (item: CatalogItem): Promise<void> => {
    const result = await supabase.from('catalog_items').update({ is_published: !item.is_published }).eq('id', item.id);
    if (result.error) { setMessage(friendlyError()); return; }
    notifySaved(item.is_published ? 'Showcase item unpublished.' : 'Showcase item published.');
    await loadAdminData();
  };

  const handleSettingsSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!settings) return;
    const result = await supabase.from('site_settings').update(settings).eq('id', 1);
    if (result.error) { setMessage(friendlyError()); return; }
    notifySaved('Company details updated.');
    await loadAdminData();
  };

  const startEditGoat = (goat: Goat): void => {
    setGoatDraft({ ...goat, pregnancy_status: goat.pregnancy_status ?? '' });
    setEditingGoatId(goat.id);
    setTab('goats');
  };

  const startEditItem = (item: CatalogItem): void => {
    setItemDraft(item);
    setEditingItemId(item.id);
    setTab('items');
  };

  const navItems = [
    { id: 'goats' as const, label: 'Goat marketplace', icon: Leaf, count: goats.length },
    { id: 'items' as const, label: 'Products & services', icon: LayoutDashboard, count: items.length },
    { id: 'inquiries' as const, label: 'Enquiries', icon: MessageSquare, count: inquiries.length },
    { id: 'settings' as const, label: 'Company details', icon: Settings2 },
  ];

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#241a14]/70 p-0 sm:p-6">
      <div className="mx-auto flex min-h-full max-w-7xl overflow-hidden bg-[#fbfaf7] shadow-2xl sm:min-h-[calc(100vh-48px)] sm:rounded-3xl">
        <aside className="hidden w-72 shrink-0 flex-col bg-[#2b211b] p-6 text-white md:flex">
          <div className="flex items-center gap-3 border-b border-white/10 pb-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#d3a33f] text-[#2b211b]"><ShieldCheck size={21} /></div>
            <div><p className="font-display text-lg font-bold">AKAREB</p><p className="text-[10px] uppercase tracking-[0.22em] text-[#d3a33f]">Control room</p></div>
          </div>
          <div className="mt-8 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return <button key={item.id} onClick={() => setTab(item.id)} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${tab === item.id ? 'bg-white text-[#2b211b]' : 'text-white/60 hover:bg-white/10 hover:text-white'}`}><Icon size={18} /><span className="flex-1">{item.label}</span>{item.count !== undefined && <span className="text-xs opacity-60">{item.count}</span>}</button>;
            })}
          </div>
          <div className="mt-auto border-t border-white/10 pt-5 text-xs text-white/50"><p className="mb-2">Signed in as</p><p className="truncate text-white/80">{email}</p><button onClick={onSignOut} className="mt-5 flex items-center gap-2 text-[#d3a33f] hover:text-white"><LogOut size={15} /> Sign out</button></div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="flex items-center justify-between border-b border-[#2b211b]/10 bg-white/80 px-5 py-4 backdrop-blur sm:px-8">
            <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#237346]">Administrator area</p><h1 className="font-display text-xl font-bold text-[#2b211b] sm:text-2xl">{navItems.find((item) => item.id === tab)?.label}</h1></div>
            <div className="flex items-center gap-2"><button onClick={() => void loadAdminData()} className="rounded-full p-2 text-[#6c625b] transition hover:bg-[#f2eee7] hover:text-[#2b211b]" aria-label="Refresh data"><RefreshCw size={18} className={loading ? 'animate-spin' : ''} /></button><button onClick={onClose} className="rounded-full p-2 text-[#6c625b] transition hover:bg-[#f2eee7] hover:text-[#2b211b]" aria-label="Close dashboard"><X size={20} /></button></div>
          </header>

          <div className="flex gap-2 overflow-x-auto border-b border-[#2b211b]/10 px-5 py-3 md:hidden"><span className="mr-1 flex items-center text-xs font-semibold uppercase tracking-wider text-[#8b8179]">Menu</span>{navItems.map((item) => <button key={item.id} onClick={() => setTab(item.id)} className={`whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold ${tab === item.id ? 'bg-[#237346] text-white' : 'bg-[#f2eee7] text-[#6c625b]'}`}>{item.label}</button>)}</div>
          <div className="p-5 sm:p-8">
            {message && <div className="mb-6 flex items-center gap-2 rounded-xl border border-[#237346]/20 bg-[#eaf5ee] px-4 py-3 text-sm text-[#237346]"><CircleAlert size={16} /> {message}</div>}

            {tab === 'goats' && <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
              <section><div className="mb-4 flex items-end justify-between"><div><p className="text-sm text-[#8b8179]">Keep availability and pricing current.</p><h2 className="font-display text-2xl font-bold">{goats.length} listings</h2></div><button onClick={() => { setGoatDraft(blankGoat); setEditingGoatId(null); }} className="flex items-center gap-2 rounded-full bg-[#237346] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1a5a36]"><Plus size={16} /> New goat</button></div><div className="space-y-3">{goats.map((goat) => <div key={goat.id} className="flex items-center gap-3 rounded-2xl border border-[#2b211b]/10 bg-white p-3"><img src={goat.image_url} alt="" className="h-16 w-16 rounded-xl object-cover" /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{goat.name} · {goat.age_range}</p><span className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${goat.is_available ? 'bg-[#eaf5ee] text-[#237346]' : 'bg-[#f2eee7] text-[#8b8179]'}`}>{goat.is_available ? 'Live' : 'Hidden'}</span></div><p className="mt-1 text-xs text-[#8b8179]">{goat.category} · {goat.price_ugx ? `UGX ${new Intl.NumberFormat('en-UG').format(goat.price_ugx)}` : 'Price to confirm'}</p></div><button onClick={() => void toggleGoat(goat)} className="rounded-full p-2 text-[#8b8179] transition hover:bg-[#f2eee7] hover:text-[#237346]" aria-label={goat.is_available ? 'Hide listing' : 'Publish listing'}>{goat.is_available ? <EyeOff size={17} /> : <Eye size={17} />}</button><button onClick={() => startEditGoat(goat)} className="rounded-full p-2 text-[#8b8179] transition hover:bg-[#f2eee7] hover:text-[#237346]" aria-label="Edit goat"><Pencil size={17} /></button></div>)}</div></section>
              <GoatEditor draft={goatDraft} setDraft={setGoatDraft} onSubmit={handleGoatSubmit} editing={Boolean(editingGoatId)} />
            </div>}

            {tab === 'items' && <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_360px]"><section><div className="mb-4 flex items-end justify-between"><div><p className="text-sm text-[#8b8179]">Build the public showcase over time.</p><h2 className="font-display text-2xl font-bold">{items.length} cards</h2></div><button onClick={() => { setItemDraft(blankItem); setEditingItemId(null); }} className="flex items-center gap-2 rounded-full bg-[#237346] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1a5a36]"><Plus size={16} /> New card</button></div><div className="grid gap-3 sm:grid-cols-2">{items.map((item) => <div key={item.id} className="overflow-hidden rounded-2xl border border-[#2b211b]/10 bg-white"><img src={item.image_url} alt="" className="h-32 w-full object-cover" /><div className="p-4"><div className="flex items-start justify-between gap-2"><div><p className="font-semibold">{item.name}</p><p className="mt-1 text-xs uppercase tracking-wider text-[#237346]">{item.kind} · {item.category}</p></div><span className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${item.is_published ? 'bg-[#eaf5ee] text-[#237346]' : 'bg-[#f2eee7] text-[#8b8179]'}`}>{item.is_published ? 'Live' : 'Hidden'}</span></div><div className="mt-4 flex gap-2"><button onClick={() => void toggleItem(item)} className="flex-1 rounded-lg bg-[#f2eee7] px-3 py-2 text-xs font-semibold text-[#6c625b] hover:bg-[#e8e1d7]">{item.is_published ? 'Unpublish' : 'Publish'}</button><button onClick={() => startEditItem(item)} className="rounded-lg bg-[#f2eee7] px-3 py-2 text-[#6c625b] hover:bg-[#e8e1d7]" aria-label="Edit card"><Pencil size={15} /></button></div></div></div>)}</div></section><ItemEditor draft={itemDraft} setDraft={setItemDraft} onSubmit={handleItemSubmit} editing={Boolean(editingItemId)} /></div>}

            {tab === 'inquiries' && <section><p className="text-sm text-[#8b8179]">Customer messages submitted through the website.</p><h2 className="mt-1 font-display text-2xl font-bold">{inquiries.length} enquiries</h2><div className="mt-6 space-y-3">{inquiries.length === 0 && <div className="rounded-2xl border border-dashed border-[#2b211b]/20 bg-white p-8 text-center text-sm text-[#8b8179]">No enquiries yet.</div>}{inquiries.map((inquiry) => <article key={inquiry.id} className="rounded-2xl border border-[#2b211b]/10 bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{inquiry.name}</h3><p className="mt-1 text-sm text-[#237346]">{inquiry.phone}{inquiry.email ? ` · ${inquiry.email}` : ''}</p></div><time className="text-xs text-[#8b8179]">{new Date(inquiry.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</time></div><p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[#6c625b]">{inquiry.message}</p></article>)}</div></section>}

            {tab === 'settings' && settings && <section className="max-w-2xl"><p className="text-sm text-[#8b8179]">This information appears throughout the customer-facing site.</p><h2 className="mt-1 font-display text-2xl font-bold">Company details</h2><form onSubmit={handleSettingsSubmit} className="mt-6 space-y-5 rounded-2xl border border-[#2b211b]/10 bg-white p-5 sm:p-7"><Field label="Company name"><input value={settings.company_name} onChange={(event) => setSettings({ ...settings, company_name: event.target.value })} /></Field><Field label="Location"><input value={settings.location} onChange={(event) => setSettings({ ...settings, location: event.target.value })} /></Field><Field label="Postal address"><input value={settings.postal_address} onChange={(event) => setSettings({ ...settings, postal_address: event.target.value })} /></Field><div className="grid gap-5 sm:grid-cols-2"><Field label="Primary phone"><input value={settings.phone_primary} onChange={(event) => setSettings({ ...settings, phone_primary: event.target.value })} /></Field><Field label="Secondary phone"><input value={settings.phone_secondary} onChange={(event) => setSettings({ ...settings, phone_secondary: event.target.value })} /></Field></div><Field label="Email"><input type="email" value={settings.email} onChange={(event) => setSettings({ ...settings, email: event.target.value })} /></Field><div className="grid gap-5 sm:grid-cols-2"><Field label="Training without accommodation (UGX)"><input type="number" value={settings.internship_without_accommodation_ugx} onChange={(event) => setSettings({ ...settings, internship_without_accommodation_ugx: Number(event.target.value) })} /></Field><Field label="Training with accommodation (UGX)"><input type="number" value={settings.internship_with_accommodation_ugx} onChange={(event) => setSettings({ ...settings, internship_with_accommodation_ugx: Number(event.target.value) })} /></Field></div><button type="submit" className="flex items-center gap-2 rounded-full bg-[#237346] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1a5a36]"><Save size={16} /> Save company details</button></form></section>}
          </div>
        </main>
      </div>
    </div>
  );
}

function GoatEditor({ draft, setDraft, onSubmit, editing }: { draft: GoatDraft; setDraft: (draft: GoatDraft) => void; onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>; editing: boolean }) {
  return <form onSubmit={onSubmit} className="rounded-2xl border border-[#2b211b]/10 bg-white p-5 sm:p-6"><div className="mb-5 flex items-center justify-between"><h3 className="font-display text-xl font-bold">{editing ? 'Edit listing' : 'New listing'}</h3>{editing && <span className="text-xs text-[#237346]">Editing</span>}</div><div className="space-y-4"><Field label="Goat name"><input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="e.g. Female Kid" /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Category"><select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}><option>Kids</option><option>Does</option><option>Doelings</option><option>Pregnant Does</option><option>Bucks</option><option>Bucklings</option></select></Field><Field label="Age"><input required value={draft.age_range} onChange={(event) => setDraft({ ...draft, age_range: event.target.value })} placeholder="3–6 months" /></Field></div><div className="grid gap-4 sm:grid-cols-2"><Field label="Sex"><select value={draft.sex} onChange={(event) => setDraft({ ...draft, sex: event.target.value })}><option>Female</option><option>Male</option></select></Field><Field label="Price in UGX"><input type="number" value={draft.price_ugx ?? ''} onChange={(event) => setDraft({ ...draft, price_ugx: event.target.value ? Number(event.target.value) : null })} placeholder="Leave blank to confirm later" /></Field></div><Field label="Pregnancy status"><input value={draft.pregnancy_status ?? ''} onChange={(event) => setDraft({ ...draft, pregnancy_status: event.target.value })} placeholder="Optional" /></Field><Field label="Photo URL"><input required type="url" value={draft.image_url} onChange={(event) => setDraft({ ...draft, image_url: event.target.value })} placeholder="https://..." /></Field><Field label="Description"><textarea required rows={4} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></Field><label className="flex items-center gap-3 text-sm font-semibold text-[#6c625b]"><input type="checkbox" checked={draft.is_available} onChange={(event) => setDraft({ ...draft, is_available: event.target.checked, status: event.target.checked ? 'Available' : 'Currently unavailable' })} className="h-4 w-4 accent-[#237346]" /> Visible in marketplace</label><label className="flex items-center gap-3 text-sm font-semibold text-[#6c625b]"><input type="checkbox" checked={draft.featured} onChange={(event) => setDraft({ ...draft, featured: event.target.checked })} className="h-4 w-4 accent-[#237346]" /> Feature on homepage</label><button type="submit" className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2b211b] px-5 py-3 text-sm font-semibold text-white hover:bg-[#402f24]"><Save size={16} /> Save goat listing</button></div></form>;
}

function ItemEditor({ draft, setDraft, onSubmit, editing }: { draft: ItemDraft; setDraft: (draft: ItemDraft) => void; onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>; editing: boolean }) {
  return <form onSubmit={onSubmit} className="rounded-2xl border border-[#2b211b]/10 bg-white p-5 sm:p-6"><div className="mb-5 flex items-center justify-between"><h3 className="font-display text-xl font-bold">{editing ? 'Edit card' : 'New card'}</h3></div><div className="space-y-4"><Field label="Name"><input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="e.g. Dairy goats" /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Type"><select value={draft.kind} onChange={(event) => setDraft({ ...draft, kind: event.target.value as 'product' | 'service' })}><option value="product">Product</option><option value="service">Service</option></select></Field><Field label="Category"><input required value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} placeholder="Breeding" /></Field></div><Field label="Photo URL"><input required type="url" value={draft.image_url} onChange={(event) => setDraft({ ...draft, image_url: event.target.value })} /></Field><Field label="Description"><textarea required rows={5} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></Field><label className="flex items-center gap-3 text-sm font-semibold text-[#6c625b]"><input type="checkbox" checked={draft.is_published} onChange={(event) => setDraft({ ...draft, is_published: event.target.checked })} className="h-4 w-4 accent-[#237346]" /> Publish on website</label><button type="submit" className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2b211b] px-5 py-3 text-sm font-semibold text-white hover:bg-[#402f24]"><Save size={16} /> Save showcase card</button></div></form>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm font-semibold text-[#6c625b]"><span className="mb-2 block text-xs uppercase tracking-wider text-[#8b8179]">{label}</span>{children}</label>;
}
