import { Link } from 'expo-router';

import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { usePrefs } from '@/lib/prefs';

export default function NotFound() {
  const { c, t } = usePrefs();
  return (
    <Screen title={t.notFound.title}>
      <Link href="/" style={{ marginTop: 16 }}>
        <T v="label" color={c.rujYazi} style={{ textDecorationLine: 'underline' }}>
          {t.notFound.back}
        </T>
      </Link>
    </Screen>
  );
}
