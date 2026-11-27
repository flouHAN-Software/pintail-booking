// Portfolio images: real screens of the web build (desktop 1440×900 @2x, phone 375×812 @3x).
//   npm run build && npm run shots        →  output/01-…png (Turkish, with a few in English)
//   npm run shots -- en                   →  output/en-01-…png (the same screens in English)
// Every image starts from an empty browser profile with the welcome tag already seen (except 09).
// All are taken at the same moment in New York (see clock.mjs).   ONLY=01,07 npm run shots  →  just those two
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

import { atShotTime } from './clock.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '..', 'output');
const EN = process.argv[2] === 'en';
const L = EN ? 'en' : 'tr';
const PRE = EN ? 'en-' : '';
const ONLY = process.env.ONLY?.split(',');
const want = (n) => !ONLY || ONLY.includes(n);
const T = {
  tr: {
    next: 'Sıradaki randevunuz',
    view: 'Defter görünümü',
    week: 'Hafta',
    leave: 'İzin ekle: June Okafor',
    leaveSheet: 'İzin ekle · June Okafor',
    two: '2 gün',
    welcome: 'Tanıtım kartı',
    freed: /^Boşaldı · /,
  },
  en: {
    next: 'Your next appointment',
    view: 'Book view',
    week: 'Week',
    leave: 'Add time off: June Okafor',
    leaveSheet: 'Time off · June Okafor',
    two: '2 days',
    welcome: 'Introduction',
    freed: /^Freed up · /,
  },
}[L];

let BASE = process.env.BASE;
let server;
if (!BASE) {
  BASE = 'http://localhost:5197';
  server = spawn(process.execPath, [join(HERE, 'serve.mjs'), '5197'], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 600));
}
await mkdir(OUT, { recursive: true });

const b = await chromium.launch();
async function page({ phone = false, lang = L, theme = 'light', welcome = false, w = 1440, h = 900 } = {}) {
  const ctx = await b.newContext(
    phone ? { viewport: { width: 375, height: 812 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } : { viewport: { width: w, height: h }, deviceScaleFactor: 2 },
  );
  await atShotTime(ctx);
  if (!welcome) await ctx.addInitScript(() => localStorage.setItem('pintail:welcome', 'seen'));
  const p = await ctx.newPage();
  p.q = `?lang=${lang}&theme=${theme}`;
  return p;
}
const go = async (p, route) => {
  await p.goto(`${BASE}${route}${p.q}`, { waitUntil: 'networkidle' });
  await p.waitForSelector('[role="heading"][aria-level="1"]', { timeout: 15000 });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
};
const shot = async (p, name) => {
  await p.waitForTimeout(700); // sheets and tags finish moving
  await p.screenshot({ path: join(OUT, PRE + name) });
  console.log('görsel', PRE + name);
  await p.context().close();
};
const timeTag = (p) => p.getByRole('link', { name: /^(Bugün|Yarın|Pzt|Sal|Çar|Per|Cum|Cmt|Paz|Today|Tomorrow|Mon|Tue|Wed|Thu|Fri|Sat|Sun)[, ]/ }).first();

// 01. Desktop, side by side: the client app on the left, the salon's book on the right.
if (want('01')) {
  const p = await page();
  await go(p, '/');
  await shot(p, '01-yan-yana.png');
}
// 02. Phone: choosing a time, the tag swings on its hole.
if (want('02')) {
  const p = await page({ phone: true });
  await go(p, '/');
  await timeTag(p).click();
  await p.waitForSelector('[role="radio"][aria-checked="true"]');
  await shot(p, '02-saat-secimi.png');
}
// 03. Phone (English): booked, the card hangs on the ring.
if (!EN && want('03')) {
  const p = await page({ phone: true, lang: 'en' });
  await go(p, '/');
  await timeTag(p).click();
  await p.getByRole('button', { name: 'Continue' }).click();
  await p.getByRole('button', { name: 'Confirm appointment' }).click();
  await p.getByRole('heading', { name: 'You’re booked' }).waitFor();
  await p.waitForTimeout(1500);
  await shot(p, '03-randevu-alindi.png');
}
// 04. Phone, dark: the ticket with its countdown and timeline.
if (want('04')) {
  const p = await page({ phone: true, theme: 'dark' });
  await go(p, '/');
  await p.getByText(T.next).first().evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await p.mouse.wheel(0, -60);
  await shot(p, '04-bilet-koyu.png');
}
// 05. Phone: the salons map.
if (want('05')) {
  const p = await page({ phone: true });
  await go(p, '/salons');
  await shot(p, '05-salonlar-haritasi.png');
}
// 06. Desktop, English dark: a freed slot, offered and ready to give to someone waiting.
if (!EN && want('06')) {
  const p = await page({ lang: 'en', theme: 'dark' });
  await go(p, '/');
  await p.getByRole('region', { name: 'Appointment book, scrolls sideways' }).getByRole('button', { name: /^Freed up · / }).first().click();
  await p.getByRole('dialog', { name: /^Freed slot · / }).waitFor();
  await shot(p, '06-bosalan-saat-koyu.png');
}
// 07. Desktop: the week at a glance.
if (want('07')) {
  const p = await page();
  await go(p, '/');
  await p.getByRole('radiogroup', { name: T.view }).getByRole('radio', { name: T.week }).click();
  await shot(p, '07-hafta.png');
}
// 08. Phone: time off for a stylist.
if (want('08')) {
  const p = await page({ phone: true });
  await go(p, '/business/hours');
  await p.getByRole('button', { name: T.leave }).click();
  await p.getByRole('dialog', { name: T.leaveSheet }).waitFor();
  await p.getByRole('radio', { name: T.two }).click();
  await shot(p, '08-izin.png');
}
// 09. Desktop, first visit: the swatch tag hanging from the concept label.
if (want('09')) {
  const p = await page({ welcome: true });
  await go(p, '/');
  await p.getByRole('region', { name: T.welcome }).waitFor();
  await p.waitForTimeout(1200);
  await shot(p, '09-karsilama.png');
}
// 10. Phone: the salon's own day book around noon, with the freed slot.
if (want('10')) {
  const p = await page({ phone: true });
  await go(p, '/business');
  await p.getByRole('button', { name: T.freed }).first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await shot(p, '10-telefon-defter.png');
}
// 11. Phone, English: About this project.
if (!EN && want('11')) {
  const p = await page({ phone: true, lang: 'en' });
  await go(p, '/about');
  await p.getByRole('heading', { name: 'What was built' }).evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await shot(p, '11-hakkinda.png');
}
// 12. The site's project card (1200×800, dark, English): side by side at a smaller desktop width.
if (!EN && want('12')) {
  const p = await page({ lang: 'en', theme: 'dark', w: 1200, h: 800 });
  await go(p, '/');
  await shot(p, '12-kart-koyu.png');
}

await b.close();
server?.kill();
