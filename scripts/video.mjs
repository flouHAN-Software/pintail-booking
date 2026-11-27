// Desktop video (16:10, 1440×900): the client app and the salon's book side by side, one set of data.
// A real recording of the web build.
//   npm run build && npm run video -- tr   →  output/tanitim-tr.mp4 + .jpg
//   npm run video -- en                    →  output/tanitim-en.mp4 + .jpg
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

import { atShotTime } from './clock.mjs';
import { encode, overlay, record, serve } from './rec.mjs';

const LANG = process.argv[2] === 'en' ? 'en' : 'tr';
const W = 1440;
const H = 900;
const OUT = fileURLToPath(new URL('../output/', import.meta.url));
const TMP = fileURLToPath(new URL(`../output/checks/video-${LANG}/`, import.meta.url));

const L = {
  tr: {
    caps: [
      'Solda müşterinin uygulaması, sağda salonun randevu defteri. İkisi aynı veriyi kullanıyor.',
      'Müşteri bir saat seçiyor. “Fark etmez” seçiliyse o saatte boş olan uzman atanıyor.',
      'Onaylanan randevu sağdaki deftere “Yeni · uygulamadan” diye düşüyor.',
      'Hafta görünümü: her uzmanın gününün ne kadarı dolu.',
      'Müşteri kaş randevusunu iptal ediyor. Saat bekleme listesindeki Mina T.’ye 15 dakikalığına teklif ediliyor.',
      'Salon boşalan saati bekleyen birine elle de verebiliyor.',
      'Bekleme listesinde Mina T. artık “Randevuya geçti”.',
      'flouHAN Software konsept çalışması · flouhan.com',
    ],
    tag: /^(Bugün|Yarın|Pzt|Sal|Çar|Per|Cum|Cmt|Paz) \d{2}\.\d{2}$/,
    cont: 'Devam',
    confirm: 'Randevuyu onayla',
    mine: 'Randevularım',
    cancel: 'İptal et',
    dialog: 'Randevuyu iptal et',
    yes: 'Randevuyu iptal et',
    close: 'Kapat',
    book: 'Randevu defteri, yana kaydırılabilir',
    view: 'Defter görünümü',
    week: 'Hafta',
    day: 'Gün',
    isNew: /Yeni · uygulamadan$/,
    freed: /^Boşaldı · 17\.15/,
    give: 'Randevu ver: Mina T.',
    waitTab: 'Bekleme',
    booked: 'Randevuya geçti',
  },
  en: {
    caps: [
      'The client’s app on the left, the salon’s appointment book on the right. Both run on the same data.',
      'The client picks a time. With “Anyone” chosen, a stylist free at that time is assigned.',
      'The booking lands in the book on the right as “New · from the app”.',
      'The week view: how full each stylist’s day is.',
      'The client cancels her brow appointment. The slot is offered to Mina T. on the waitlist for 15 minutes.',
      'The salon can also hand a freed slot to someone waiting.',
      'On the waitlist, Mina T. now shows as “Booked in”.',
      'A concept project by flouHAN Software · flouhan.com',
    ],
    tag: /^(Today|Tomorrow|Mon|Tue|Wed|Thu|Fri|Sat|Sun)[, ]/,
    cont: 'Continue',
    confirm: 'Confirm appointment',
    mine: 'My appointments',
    cancel: 'Cancel',
    dialog: 'Cancel this appointment',
    yes: 'Cancel appointment',
    close: 'Close',
    book: 'Appointment book, scrolls sideways',
    view: 'Book view',
    week: 'Week',
    day: 'Day',
    isNew: /New · from the app$/,
    freed: /^Freed up · 5:15/,
    give: 'Book them in: Mina T.',
    waitTab: 'Waitlist',
    booked: 'Booked in',
  },
}[LANG];

const srv = await serve(5195);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, colorScheme: 'light' });
await atShotTime(ctx);
await ctx.addInitScript(overlay, false);
await ctx.addInitScript(() => localStorage.setItem('pintail:welcome', 'seen'));
const page = await ctx.newPage();
const pause = (ms) => page.waitForTimeout(ms);
const cap = (step, text, pos) => page.evaluate(([s, t, p]) => window.__cap?.(s, t, p), [step, text, pos]);
async function click(loc) {
  loc = loc.first();
  await loc.scrollIntoViewIfNeeded();
  await pause(200);
  const bb = await loc.boundingBox();
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2, { steps: 22 });
  await pause(220);
  await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2);
}

// Load each screen once first, so nothing flashes blank while its code arrives during the take.
for (const r of ['/appointments', '/book/kesim-fon']) await page.goto(`${srv.base}${r}?lang=${LANG}&theme=light`, { waitUntil: 'networkidle' });
await page.goto(`${srv.base}/?lang=${LANG}&theme=light`, { waitUntil: 'networkidle' });
await page.waitForSelector('[role="heading"][aria-level="1"]');
await page.evaluate(() => document.fonts.ready);
await page.mouse.move(720, 300);
await pause(600);
const rec = await record(ctx, page, TMP, { maxWidth: W, maxHeight: H });
const book = page.getByRole('region', { name: L.book });

await cap(1, L.caps[0]);
await pause(3800);
await click(page.getByRole('link', { name: L.tag }));
await page.getByRole('button', { name: L.cont }).waitFor();
await pause(400);
await cap(2, L.caps[1]);
await pause(3200);
await click(page.getByRole('button', { name: L.cont }));
await page.getByRole('button', { name: L.confirm }).waitFor();
await pause(1200);
await click(page.getByRole('button', { name: L.confirm }));
const fresh = book.getByRole('button', { name: L.isNew });
await fresh.waitFor();
await fresh.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' }));
await pause(500);
await cap(3, L.caps[2]);
await pause(3800);
await click(page.getByRole('radiogroup', { name: L.view }).getByRole('radio', { name: L.week }));
await pause(400);
await cap(4, L.caps[3]);
await pause(3400);
await click(page.getByRole('radiogroup', { name: L.view }).getByRole('radio', { name: L.day }));
await cap(null, '');
await pause(500);
await click(page.getByRole('link', { name: L.mine }));
await page.getByRole('button', { name: L.cancel }).nth(1).waitFor();
await pause(600);
await click(page.getByRole('button', { name: L.cancel }).nth(1));
const dlg = page.getByRole('dialog', { name: L.dialog });
await dlg.getByRole('button', { name: L.yes }).waitFor();
await pause(1200);
await click(dlg.getByRole('button', { name: L.yes }));
await pause(1400);
await click(dlg.getByRole('button', { name: L.close }));
const freed = book.getByRole('button', { name: L.freed });
await freed.waitFor();
await freed.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' }));
await pause(500);
await cap(5, L.caps[4]);
await pause(4400);
await click(freed);
await page.getByRole('button', { name: L.give }).waitFor();
await pause(400);
await cap(6, L.caps[5]);
await pause(2600);
await click(page.getByRole('button', { name: L.give }));
await pause(1500);
await click(page.getByRole('dialog').getByRole('button', { name: L.close }));
await pause(600);
await click(page.getByRole('tab', { name: L.waitTab }));
await page.getByText(L.booked, { exact: true }).first().waitFor();
await pause(400);
await cap(7, L.caps[6]);
await pause(3200);
await page.mouse.move(720, 60, { steps: 18 });
await cap(null, L.caps[7]);
await pause(2800);

const res = await rec.stop();
await b.close();
srv.stop();
const sec = encode(res, TMP, { mp4: join(OUT, `tanitim-${LANG}.mp4`), jpg: join(OUT, `tanitim-${LANG}.jpg`), w: W, h: H, posterAt: 1 });
console.log(`tanitim-${LANG}.mp4 · ${sec} sn`);
