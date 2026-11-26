import type { IconName } from '@/components/Icon';
import type { SalonTab } from '@/lib/demo';

// Client app destinations (the comb bar) and the salon sections.

export type ClientHref = '/' | '/appointments' | '/salons';

export const clientNav: { href: ClientHref; key: 'book' | 'bookings' | 'salons'; icon: IconName }[] = [
  { href: '/', key: 'book', icon: 'kesim' },
  { href: '/appointments', key: 'bookings', icon: 'etiket' },
  { href: '/salons', key: 'salons', icon: 'kemer' },
];

export const salonHref: Record<SalonTab, '/business' | '/business/waitlist' | '/business/hours'> = {
  book: '/business',
  waitlist: '/business/waitlist',
  hours: '/business/hours',
};

export function salonTabOf(path: string): SalonTab {
  if (path.startsWith('/business/waitlist')) return 'waitlist';
  if (path.startsWith('/business/hours')) return 'hours';
  return 'book';
}

export function isActive(path: string, href: string) {
  if (href === '/') return path === '/';
  return path === href || path.startsWith(href + '/');
}
