import { COMPANY } from '@/lib/data';
import type { CatalogItem, Goat } from '@/lib/types';

export function formatUgx(value: number | null): string {
  if (value === null) return 'Requires price confirmation';
  return `UGX ${new Intl.NumberFormat('en-UG').format(value)}`;
}

export function whatsappUrl(message: string): string {
  return `https://wa.me/${COMPANY.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function goatEnquiryMessage(goat: Goat): string {
  return [
    `Hello ${COMPANY.name}. I would like to enquire about a goat.`,
    '',
    `Product: ${goat.name}`,
    `Category: ${goat.category}`,
    `Age: ${goat.age_range}`,
    `Price: ${formatUgx(goat.price_ugx)}`,
    '',
    'Please confirm availability and the next steps. Thank you.',
  ].join('\n');
}

export function productEnquiryMessage(item: CatalogItem): string {
  return [
    `Hello ${COMPANY.name}. I would like to enquire about a product/service.`,
    '',
    `Product: ${item.name}`,
    `Category: ${item.category}`,
    '',
    item.description,
    '',
    'Please share more details. Thank you.',
  ].join('\n');
}
