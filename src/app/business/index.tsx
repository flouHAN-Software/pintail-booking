import { router } from 'expo-router';

import { SalonPane } from '@/components/salon/SalonPane';
import { salonHref } from '@/lib/nav';

export default function SalonBook() {
  return <SalonPane tab="book" onTab={(t) => router.replace(salonHref[t])} primary />;
}
