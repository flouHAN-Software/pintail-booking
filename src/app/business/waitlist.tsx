import { router } from 'expo-router';

import { SalonPane } from '@/components/salon/SalonPane';
import { salonHref } from '@/lib/nav';

export default function SalonWaitlist() {
  return <SalonPane tab="waitlist" onTab={(t) => router.replace(salonHref[t])} primary />;
}
