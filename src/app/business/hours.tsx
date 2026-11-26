import { router } from 'expo-router';

import { SalonPane } from '@/components/salon/SalonPane';
import { salonHref } from '@/lib/nav';

export default function SalonHours() {
  return <SalonPane tab="hours" onTab={(t) => router.replace(salonHref[t])} primary />;
}
