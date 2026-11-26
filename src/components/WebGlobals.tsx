import { useEffect } from 'react';
import { Platform } from 'react-native';

import { usePrefs } from '@/lib/prefs';

// Web-only page settings: document language, page background, the focus ring and text selection.
// The browser cursor is never hidden or replaced.
export function WebGlobals() {
  const { c, lang, scheme } = usePrefs();
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.documentElement.lang = lang;
    document.documentElement.style.colorScheme = scheme;
    let el = document.getElementById('pintail-globals') as HTMLStyleElement | null;
    if (!el) {
      el = document.createElement('style');
      el.id = 'pintail-globals';
      document.head.appendChild(el);
    }
    el.textContent = `
      html, body { background: ${c.zemin}; }
      ::selection { background: ${c.pudra}; color: ${c.metin}; }
      :focus { outline: none; }
      :focus-visible { outline: 3px solid ${c.odak} !important; outline-offset: 2px; border-radius: 10px; }
      [data-on-stage] :focus-visible { outline-color: ${c.sahneUstu} !important; }
      [role="heading"]:focus-visible { outline: none !important; }
    `;
    let meta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = c.zemin;
  }, [c, lang, scheme]);
  return null;
}
