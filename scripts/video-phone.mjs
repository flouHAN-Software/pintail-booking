// Phone video (portrait, 1080×1920): Elif books, cancels her brow appointment, and the salon gives
// the freed slot to the person waiting. A real recording of the web build.
//   npm run build && npm run video-phone -- tr   →  output/telefon-tr.mp4 + .jpg
//   npm run video-phone -- en                    →  output/telefon-en.mp4 + .jpg
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

import { atShotTime } from './clock.mjs';
import { encode, overlay, record, serve } from './rec.mjs';

const LANG = process.argv[2] === 'en' ? 'en' : 'tr';
const W = 360;
const H = 640;
const OUT = fileURLToPath(new URL('../output/', import.meta.url));
const TMP = fileURLToPath(new URL(`../output/checks/video-phone-${LANG}/`, import.meta.url));

const L = {
  tr: {
    caps: [
      'Sıradaki randevu en üstte bir bilet: geri sayım ve ücretsiz iptal için son saat.',
      'Her hizmetin ilk boş saatleri hazır. Bir saat etiketine dokunuyor.',
      '“Fark etmez” seçili: o saatte boş olan uzman atanıyor ve bu yazıyor.',
      'Onay ekranı iptal kuralını açıkça yazıyor.',
      'Randevu alındı; salonun defterine de düştü.',
      'Kaş randevusunu iptal ediyor; son saatten önce, ücret yok.',
      'Boşalan saat bekleme listesindeki Mina T.’ye 15 dakikalığına teklif ediliyor.',
      'Salonun defterinde aynı saat kesik çerçeveyle duruyor.',
      'Salon saati bekleyen birine elle de verebiliyor.',
      'flouHAN Software konsept çalışması · flouhan.com',
    ],
    tag: /^(Bugün|Yarın|Pzt|Sal|Çar|Per|Cum|Cmt|Paz) \d{2}\.\d{2}$/,
    services: 'Hizmetler ve ilk boş saatler',
    cont: 'Devam',
    confirm: 'Randevuyu onayla',
    mine: 'Randevularım',
    cancel: 'İptal et',
    dialog: 'Randevuyu iptal et',
    yes: 'Randevuyu iptal et',
    close: 'Kapat',
    shut: 'Kapat',
    account: 'Hesabım: Elif Demir',
    toSalon: /Salon moduna geç/,
    freed: /^Boşaldı · 17\.15/,
    give: 'Randevu ver: Mina T.',
  },
  en: {
    caps: [
      'Your next appointment sits at the top as a ticket: countdown and free-cancellation deadline.',
      'Each service shows its first free times. Tap a time tag.',
      '“Anyone” is chosen, so a free stylist is assigned, and it says who.',
      'The confirm screen spells out the cancellation rule.',
      'Booked, and it is in the salon’s book too.',
      'Cancel the brow appointment: before the deadline, so no fee.',
      'The freed slot is offered to Mina T. on the waitlist for 15 minutes.',
      'In the salon’s book, the same slot shows with a dashed edge.',
      'The salon can also hand it to someone waiting.',
      'A concept project by flouHAN Software · flouhan.com',
    ],
    tag: /^(Today|Tomorrow|Mon|Tue|Wed|Thu|Fri|Sat|Sun)[, ]/,
    services: 'Services and the next free times',
    cont: 'Continue',
    confirm: 'Confirm appointment',
    mine: 'My appointments',
    cancel: 'Cancel',
    dialog: 'Cancel this appointment',
    yes: 'Cancel appointment',
    close: 'Close',
    shut: 'Close',
    account: 'My account: Elif Demir',
    toSalon: /Switch to salon mode/,
    freed: /^Freed up · 5:15/,
    give: 'Book them in: Mina T.',
  },
}[LANG];

const srv = await serve(5196);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, colorScheme: 'light' });
await atShotTime(ctx);
await ctx.addInitScript(overlay, true);
await ctx.addInitScript(() => localStorage.setItem('pintail:welcome', 'seen'));
const page = await ctx.newPage();
const pause = (ms) => page.waitForTimeout(ms);
const cap = (step, text, pos = 'top') => page.evaluate(([s, t, p]) => window.__cap?.(s, t, p), [step, text, pos]);
async function tap(loc) {
  loc = loc.first();
  await loc.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'smooth' }));
  await pause(450);
  const bb = await loc.boundingBox();
  if (bb) await page.evaluate(([x, y]) => window.__tap?.(x, y), [bb.x + bb.width / 2, bb.y + bb.height / 2]);
  await pause(150);
  await loc.tap({ timeout: 8000 });
}

// Load each screen once first, so no screen flashes blank while its code arrives during the take.
for (const r of ['/business', '/appointments', '/book/kesim-fon']) await page.goto(`${srv.base}${r}?lang=${LANG}&theme=light`, { waitUntil: 'networkidle' });
await page.goto(`${srv.base}/?lang=${LANG}&theme=light`, { waitUntil: 'networkidle' });
await page.waitForSelector('[role="heading"][aria-level="1"]');
await page.evaluate(() => document.fonts.ready);
await pause(600);
const rec = await record(ctx, page, TMP, { maxWidth: W * 3, maxHeight: H * 3 });

await cap(1, L.caps[0], 'bottom');
await pause(3200);
await page.getByRole('heading', { name: L.services }).evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'smooth' }));
await pause(900);
await cap(2, L.caps[1]);
await pause(2300);
await tap(page.getByRole('link', { name: L.tag }));
await page.getByRole('button', { name: L.cont }).waitFor();
await pause(500);
await cap(3, L.caps[2]);
await pause(3000);
await tap(page.getByRole('button', { name: L.cont }));
await page.getByRole('button', { name: L.confirm }).waitFor();
await pause(500);
await cap(4, L.caps[3]);
await pause(2400);
await tap(page.getByRole('button', { name: L.confirm }));
await pause(700);
await cap(5, L.caps[4]);
await pause(2800);
await cap(null, '');
await tap(page.getByRole('link', { name: L.mine }));
await page.getByRole('button', { name: L.cancel }).nth(1).waitFor();
await pause(500);
await cap(6, L.caps[5]);
await pause(2000);
await tap(page.getByRole('button', { name: L.cancel }).nth(1));
const dlg = page.getByRole('dialog', { name: L.dialog });
await dlg.getByRole('button', { name: L.yes }).waitFor();
await pause(1600);
await tap(dlg.getByRole('button', { name: L.yes }));
await pause(500);
await cap(7, L.caps[6]);
await pause(3200);
await tap(dlg.getByRole('button', { name: L.close }));
await pause(500);
await tap(page.getByRole('button', { name: L.account }));
await pause(900);
await tap(page.getByRole('link', { name: L.toSalon }));
const freed = page.getByRole('button', { name: L.freed });
await freed.waitFor();
await freed.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'smooth' }));
await pause(700);
await cap(8, L.caps[7], 'bottom');
await pause(2800);
await tap(freed);
await page.getByRole('button', { name: L.give }).waitFor();
await pause(500);
await cap(9, L.caps[8]);
await pause(2200);
await tap(page.getByRole('button', { name: L.give }));
await pause(1600);
await tap(page.getByRole('dialog').getByRole('button', { name: L.shut }).first());
await pause(600);
await cap(null, L.caps[9], 'bottom');
await pause(2800);

const res = await rec.stop();
await b.close();
srv.stop();
const sec = encode(res, TMP, { mp4: join(OUT, `telefon-${LANG}.mp4`), jpg: join(OUT, `telefon-${LANG}.jpg`), w: 1080, h: 1920, posterAt: 1 });
console.log(`telefon-${LANG}.mp4 · ${sec} sn`);
