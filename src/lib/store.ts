import { defaultCatalogItems, defaultGoats, defaultSettings } from '@/lib/data';
import type { CatalogItem, Goat, Inquiry, SiteSettings } from '@/lib/types';

const KEYS = {
  goats: 'akareb.goats.v1',
  catalogItems: 'akareb.catalogItems.v1',
  settings: 'akareb.settings.v1',
  inquiries: 'akareb.inquiries.v1',
} as const;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function read<T>(key: string, fallback: T, isValid: (value: unknown) => value is T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return clone(fallback);
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : clone(fallback);
  } catch {
    return clone(fallback);
  }
}

function write(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode / quota); the site still works from defaults.
  }
}

const isGoatArray = (value: unknown): value is Goat[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'object' && item !== null && 'id' in item);

const isCatalogArray = (value: unknown): value is CatalogItem[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'object' && item !== null && 'id' in item);

const isSettings = (value: unknown): value is SiteSettings =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as SiteSettings).company_name === 'string';

const isInquiryArray = (value: unknown): value is Inquiry[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'object' && item !== null && 'id' in item);

export function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function loadGoats(): Goat[] {
  return read(KEYS.goats, defaultGoats, isGoatArray);
}

export function saveGoats(goats: Goat[]): void {
  write(KEYS.goats, goats);
}

export function loadCatalogItems(): CatalogItem[] {
  return read(KEYS.catalogItems, defaultCatalogItems, isCatalogArray);
}

export function saveCatalogItems(items: CatalogItem[]): void {
  write(KEYS.catalogItems, items);
}

export function loadSettings(): SiteSettings {
  return read(KEYS.settings, defaultSettings, isSettings);
}

export function saveSettings(settings: SiteSettings): void {
  write(KEYS.settings, settings);
}

export function loadInquiries(): Inquiry[] {
  return read(KEYS.inquiries, [], isInquiryArray);
}

export function addInquiry(inquiry: Omit<Inquiry, 'id' | 'created_at'>): Inquiry {
  const record: Inquiry = {
    ...inquiry,
    id: createId('inquiry'),
    created_at: new Date().toISOString(),
  };
  write(KEYS.inquiries, [record, ...loadInquiries()]);
  return record;
}

export function resetLocalData(): void {
  try {
    Object.values(KEYS).forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Ignore unavailable storage.
  }
}
