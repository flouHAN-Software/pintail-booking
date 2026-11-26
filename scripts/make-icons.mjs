// Draws the Pintail app icons (a Gloock "P" with the pintail comb) and saves them as PNG files in
// assets/images. Usage: node scripts/make-icons.mjs
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets', 'images');
const font = (await readFile(join(ROOT, 'node_modules/@expo-google-fonts/gloock/400Regular/Gloock_400Regular.ttf'))).toString('base64');

const RUJ = '#A8124A';
const KREM = '#FFF1EC';

// The mark on a 148-unit square: the letter and the comb lying under it.
function mark(color, { comb = true } = {}) {
  return `
    <text x="74" y="96" text-anchor="middle" font-family="Gloock" font-size="88" fill="${color}">P</text>
    ${
      comb
        ? `<path d="M24 112h44" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
           <path d="M68 108h34a4 4 0 0 1 0 8H68z" fill="${color}"/>
           <g stroke="${color}" stroke-width="2.4" stroke-linecap="round"><path d="M72 116v8M78 116v8M84 116v8M90 116v8M96 116v6"/></g>
           <path d="M106 112h20" stroke="${color}" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`
        : ''
    }`;
}

const icons = [
  // App store icon: full square, the platform rounds the corners.
  { file: 'icon.png', w: 1024, h: 1024, svg: `<rect width="148" height="148" fill="${RUJ}"/>${mark(KREM)}` },
  // Browser tab: rounded square, no comb (too fine at 48 px).
  { file: 'favicon.png', w: 48, h: 48, svg: `<rect width="148" height="148" rx="30" fill="${RUJ}"/>${mark(KREM, { comb: false })}` },
  // Splash: the mark alone on the ruj background set in app.json.
  { file: 'splash-icon.png', w: 240, h: 240, transparent: true, svg: mark(KREM) },
  { file: 'android-icon-background.png', w: 512, h: 512, svg: `<rect width="148" height="148" fill="${RUJ}"/>` },
  // Adaptive icon foreground: kept inside the central safe zone.
  { file: 'android-icon-foreground.png', w: 512, h: 512, transparent: true, svg: `<g transform="translate(22.2 22.2) scale(.7)">${mark(KREM)}</g>` },
  { file: 'android-icon-monochrome.png', w: 432, h: 432, transparent: true, svg: `<g transform="translate(22.2 22.2) scale(.7)">${mark('#FFFFFF')}</g>` },
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const ic of icons) {
  await page.setViewportSize({ width: ic.w, height: ic.h });
  await page.setContent(`<!doctype html><html><head><style>
    @font-face { font-family: Gloock; src: url(data:font/ttf;base64,${font}); }
    html, body { margin: 0; background: transparent; }
    svg { display: block; }
  </style></head><body><svg width="${ic.w}" height="${ic.h}" viewBox="0 0 148 148" xmlns="http://www.w3.org/2000/svg">${ic.svg}</svg></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(OUT, ic.file), omitBackground: !!ic.transparent });
  console.log('yazıldı', ic.file, `${ic.w}×${ic.h}`);
}
await browser.close();
