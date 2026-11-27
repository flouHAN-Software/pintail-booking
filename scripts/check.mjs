// Automated checks for the Pintail web build (Playwright, Chromium + axe-core).
//   npm run build && npm run check          builds first, then checks dist/ on a local server
//   npm run check -- --no-axe               skip the accessibility scan (faster)
//   BASE=http://localhost:8081 npm run check  check a running dev server instead
//   npm run check -- --only=salon           run one part only: screens, flows, salon or intro
// Screenshots go to output/checks/. Every run starts from an empty browser profile.
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '..', 'output', 'checks');
const AXE = !process.argv.includes('--no-axe');
const ONLY = process.argv.find((a) => a.startsWith('--only='))?.slice(7);
const run = (part) => !ONLY || ONLY === part;
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
let BASE = process.env.BASE;
let server;
if (!BASE) {
  BASE = 'http://localhost:5199';
  server = spawn(process.execPath, [join(HERE, 'serve.mjs'), '5199'], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 600));
}

const ROUTES = ['/', '/appointments', '/salons', '/salons/west-village', '/salons/long-island-city', '/book/kesim-fon', '/book/balyaj', '/about', '/guide', '/business', '/business/waitlist', '/business/hours'];
const WIDTHS = [
  [1440, 900],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [375, 812],
  [360, 740],
  [320, 640],
];
const VARIANTS = [
  ['tr', 'light'],
  ['en', 'dark'],
];

const lines = [];
let failures = 0;
const log = (s) => {
  lines.push(s);
  console.log(s);
};
const fail = (s) => {
  failures++;
  log('HATA  ' + s);
};
const ok = (s) => log('tamam ' + s);

// Runs in the page: overflow, text under 14 px, text cut with an ellipsis, small touch targets on phones.
function audit(phone) {
  const vw = document.documentElement.clientWidth;
  const hidden = (el) => {
    const s = getComputedStyle(el);
    return s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0;
  };
  const inScroller = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const o = getComputedStyle(p).overflowX;
      if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') return true;
    }
    return false;
  };
  const name = (el) => el.tagName.toLowerCase() + (el.getAttribute('aria-label') ? `[${el.getAttribute('aria-label')}]` : '') + ` "${(el.textContent || '').trim().slice(0, 28)}"`;
  const over = [];
  const small = [];
  const cut = [];
  const tiny = [];
  for (const el of document.body.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || hidden(el)) continue;
    if (r.right > vw + 1 && r.left < vw && !inScroller(el) && over.length < 6) over.push(`${name(el)} (sağ ${Math.round(r.right)} > ${vw})`);
    const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (ownText) {
      const s = getComputedStyle(el);
      if (parseFloat(s.fontSize) < 14 && small.length < 6) small.push(`${name(el)} ${s.fontSize}`);
      if ((s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none') && el.scrollWidth > el.clientWidth + 1 && cut.length < 6) cut.push(name(el));
    }
    if (phone && (el.tagName === 'A' || el.tagName === 'BUTTON' || el.getAttribute('role') === 'button' || el.getAttribute('role') === 'radio' || el.getAttribute('role') === 'link')) {
      if ((r.height < 44 || r.width < 44) && tiny.length < 6) tiny.push(`${name(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
  }
  return { pageOverflow: document.documentElement.scrollWidth - vw, over, small, cut, tiny, h1: [...document.querySelectorAll('[role="heading"][aria-level="1"]')].map((h) => h.textContent) };
}

async function axeCheck(page, tag) {
  if (!AXE) return;
  const v = (await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations;
  for (const x of v) {
    const serious = x.impact === 'serious' || x.impact === 'critical';
    if (serious) failures++;
    log(`        erişilebilirlik (${x.impact}${serious ? ', HATA' : ''}): ${x.id} · ${x.nodes.length} öğe · ör. ${String(x.nodes[0]?.target ?? '').slice(0, 80)} ${String(x.nodes[0]?.html ?? '').slice(0, 140)}  [${tag}]`);
  }
}

const browser = await chromium.launch();
// Every page counts the welcome tag as seen, except a "fresh" one (a first visit).
async function newPage(w, h, fresh = false) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  if (!fresh) await ctx.addInitScript(() => localStorage.setItem('pintail:welcome', 'seen'));
  const page = await ctx.newPage();
  page.errors = [];
  page.on('console', (m) => m.type() === 'error' && page.errors.push(m.text()));
  page.on('pageerror', (e) => page.errors.push(String(e)));
  return page;
}
async function open(page, route, lang, theme) {
  const q = lang ? `?lang=${lang}&theme=${theme}` : '';
  await page.goto(`${BASE}${route}${q}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[role="heading"][aria-level="1"]', { timeout: 15000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(120);
}
const h1 = (page) => page.locator('[role="heading"][aria-level="1"]').first().textContent();
// Screens load as separate chunks: wait until the new heading or element is on screen.
const waitH1 = async (page, text) => {
  try {
    await page.locator('[role="heading"][aria-level="1"]', { hasText: text }).first().waitFor({ timeout: 8000 });
    return true;
  } catch {
    return false;
  }
};
const visible = async (loc) => {
  try {
    await loc.first().waitFor({ state: 'visible', timeout: 8000 });
    return true;
  } catch {
    return false;
  }
};

await mkdir(OUT, { recursive: true });

// 1. Every screen at every width, Turkish light and English dark.
if (run('screens')) log('— 1. Ekran denetimi');
if (run('screens')) for (const [w, h] of WIDTHS) {
  for (const [lang, theme] of VARIANTS) {
    const page = await newPage(w, h);
    for (const route of ROUTES) {
      const tag = `${route} ${w} ${lang}-${theme}`;
      await open(page, route, lang, theme);
      const a = await page.evaluate(audit, w < 768);
      const probs = [];
      if (a.pageOverflow > 0) probs.push(`sayfa ${a.pageOverflow}px taşıyor`);
      if (a.over.length) probs.push('taşan: ' + a.over.join('; '));
      if (a.small.length) probs.push('14px altı: ' + a.small.join('; '));
      if (a.cut.length) probs.push('kesik yazı: ' + a.cut.join('; '));
      if (a.tiny.length) probs.push('küçük dokunma hedefi: ' + a.tiny.join('; '));
      if (a.h1.length !== 1) probs.push(`h1 sayısı ${a.h1.length}`);
      if (page.errors.length) probs.push('konsol: ' + page.errors.splice(0).join(' | '));
      probs.length ? fail(`${tag}: ${probs.join(' · ')}`) : ok(tag);
      if ([1440, 1024, 375].includes(w)) await axeCheck(page, tag);
      if ([1440, 1024, 375].includes(w) && ['/', '/appointments', '/business', '/salons', '/salons/west-village', '/book/kesim-fon', '/guide', '/about'].includes(route)) {
        await page.screenshot({ path: join(OUT, `${w}-${lang}-${theme}${route.replaceAll('/', '_') || '_'}.png`) });
      }
    }
    await page.context().close();
  }
}

// 2. The shell: comb bar, pocket ticket, account sheet, salon mode, top bar and the split view.
if (run('flows')) log('— 2. Kabuk, gezinme ve tercihler');
const expect = (cond, msg) => (cond ? ok(msg) : fail(msg));
if (run('flows')) {
  const page = await newPage(375, 812);
  await open(page, '/', 'tr', 'light');
  const bar = page.getByRole('navigation', { name: 'Uygulama menüsü' });
  expect((await bar.getByRole('link').count()) === 3, 'telefon: tarak çubuğunda 3 hedef');
  expect(await visible(page.getByRole('link', { name: 'Konsept çalışma' })), 'telefon: ana ekranda "Konsept çalışma" etiketi');
  expect(await visible(page.getByText('Sıradaki randevunuz')), 'ana ekran: randevu bileti görünüyor');
  expect(await visible(page.getByText('Hizmetler ve ilk boş saatler')), 'ana ekran: hizmetler ve ilk boş saatler');
  await bar.getByRole('link', { name: 'Randevular' }).click();
  expect(await waitH1(page, 'Randevularım'), 'tarak çubuğu: Randevular ekranı açılıyor');
  expect((await bar.getByRole('link', { name: 'Randevular' }).getAttribute('aria-current')) === 'page', 'tarak çubuğu: seçili hedef aria-current="page"');
  await page.waitForTimeout(200);
  expect((await page.evaluate(() => document.activeElement?.getAttribute('aria-level'))) === '1', 'ekran değişince odak yeni başlıkta');
  expect(await visible(page.getByText(/Renk formülü: 6\/0 \+ 7\/43/)), 'randevularım: geçmişte renk formülü yazıyor');
  await bar.getByRole('link', { name: 'Salonlar' }).click();
  expect(await waitH1(page, 'Salonlar'), 'tarak çubuğu: Salonlar ekranı');
  const pocket = page.getByRole('button', { name: /^Randevu biletini aç/ });
  expect(await visible(pocket), 'cepteki bilet: başka ekranlarda alt çubuğun üstünde');
  await pocket.click();
  expect(await visible(page.getByRole('dialog', { name: 'Randevu biletiniz' })), 'cepteki bilet: dokununca tam bilet açılıyor');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  expect(!(await page.getByRole('dialog', { name: 'Randevu biletiniz' }).isVisible().catch(() => false)), 'tam bilet Esc ile kapanıyor');
  await page.getByRole('button', { name: 'Hesabım: Elif Demir' }).click();
  const acct = page.getByRole('dialog', { name: 'Hesabım' });
  expect(await visible(acct), 'Hesabım alt sayfası açılıyor');
  expect(await visible(acct.getByText('© 2026 flouHAN Software. Tüm hakları saklıdır.')), 'Hesabım: telif satırı');
  await acct.getByRole('radio', { name: 'English' }).click();
  expect(await visible(page.getByRole('dialog', { name: 'My account' })), 'dil: English seçilince sayfa yerinde İngilizce oluyor');
  await page.getByRole('dialog', { name: 'My account' }).getByRole('radio', { name: 'Dark' }).click();
  await page.waitForTimeout(200);
  expect((await page.evaluate(() => getComputedStyle(document.body).backgroundColor)) === 'rgb(21, 10, 14)', 'tema: Dark seçilince zemin koyu');
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('[role="heading"][aria-level="1"]');
  const langNow = await page.evaluate(() => document.documentElement.lang);
  const bgNow = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(langNow === 'en' && bgNow === 'rgb(21, 10, 14)', 'yenileyince dil ve tema korunuyor');
  await page.getByRole('button', { name: 'My account: Elif Demir' }).click();
  await page.getByRole('link', { name: /Switch to salon mode/ }).click();
  await page.waitForURL('**/business');
  expect(await waitH1(page, 'West Village'), 'salon modu: telefonda kendi başlığıyla açılıyor');
  expect((await page.getByRole('navigation', { name: 'App menu' }).count()) === 0, 'salon modunda müşteri tarak çubuğu yok');
  await page.getByRole('tab', { name: 'Waitlist' }).click();
  await page.waitForURL('**/business/waitlist');
  expect(await visible(page.getByText('Offered', { exact: true })), 'bekleme listesi: teklif edilen kayıt görünüyor');
  await page.getByRole('button', { name: 'My account: Elif Demir' }).click();
  await page.getByRole('link', { name: /Back to client mode/ }).click();
  await page.waitForURL((u) => u.pathname === '/');
  expect(await waitH1(page, 'Book'), 'Hesabım: müşteri moduna dönüş');
  await page.context().close();
}
if (run('flows')) {
  // Booking on a phone: a free time on the home screen → time picked → review → booked → My appointments.
  const page = await newPage(375, 812);
  await open(page, '/', 'tr', 'light');
  const tag = page.getByRole('link', { name: /^(Bugün|Yarın|Pzt|Sal|Çar|Per|Cum|Cmt|Paz) \d{2}\.\d{2}$/ }).first();
  const tagText = (await tag.textContent()) ?? '';
  await tag.click();
  expect(await waitH1(page, 'Kesim ve fön'), `akış: boş saat etiketi saat seçimini açıyor (${tagText})`);
  const picked = page.locator('[role="radio"][aria-checked="true"]', { hasText: /^\d{2}\.\d{2}$/ });
  expect((await picked.count()) === 1 && tagText.endsWith((await picked.first().textContent()) ?? '-'), 'akış: dokunulan saat seçili geliyor');
  expect((await page.getByRole('navigation', { name: 'Uygulama menüsü' }).count()) === 0, 'akış: tarak çubuğu akış boyunca gizli');
  expect(await visible(page.getByText(/Bu saatte .*uzman|Bu saatte boş olan uzman/)), 'akış: "Fark etmez" kimin atandığını söylüyor');
  await page.getByRole('button', { name: 'Devam' }).click();
  expect(await waitH1(page, 'Randevuyu onaylayın'), 'akış: onay adımı');
  expect(await visible(page.getByText(/Ücretsiz iptal için son saat:|ücretsiz iptal süresinin içinde/)), 'onay: ücretsiz iptal kuralı yazıyor');
  await page.getByRole('button', { name: 'Randevuyu onayla' }).click();
  expect(await waitH1(page, 'Randevunuz alındı'), 'akış: "Randevunuz alındı"');
  expect(await visible(page.getByRole('button', { name: 'Takvime ekle' })), 'webde "Takvime ekle" var');
  const dl = page.waitForEvent('download', { timeout: 5000 }).catch(() => null);
  await page.getByRole('button', { name: 'Takvime ekle' }).click();
  const file = await dl;
  expect(!!file && file.suggestedFilename().endsWith('.ics'), 'takvim dosyası (.ics) iniyor');
  await page.getByRole('link', { name: 'Randevularım' }).click();
  expect(await waitH1(page, 'Randevularım'), 'akış sonu: Randevularım');
  expect((await page.getByText('Sıradaki randevunuz').count()) === 2, 'yeni randevu Randevularım’da bilet olarak görünüyor');
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('[role="heading"][aria-level="1"]');
  expect((await page.getByText('Sıradaki randevunuz').count()) === 2, 'yeni randevu yenilemede kalıyor');
  // The time just booked is no longer offered.
  await page.goto(`${BASE}/book/kesim-fon`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[role="heading"][aria-level="1"]');
  expect(await visible(page.getByRole('radio', { name: 'Fark etmez' })), 'saat seçimi: "Fark etmez" seçeneği');
  await page.getByRole('radio', { name: 'Imani' }).click();
  expect(await visible(page.getByText(/^Imani Brooks/).first()) || (await page.getByText('Bir saat seçin').isVisible()), 'saat seçimi: uzman seçilince saatler o uzmana göre');
  const full = page.getByRole('radio', { name: /Dolu$/ }).first();
  if (await full.count()) {
    await full.click();
    await page.getByRole('button', { name: 'Bekleme listesine yazılın' }).click();
    expect(await visible(page.getByText(/Bekleme listesindesiniz/)), 'dolu gün: bekleme listesine yazılınıyor');
  } else ok('dolu gün yok; bekleme listesi denemesi atlandı');
  await page.goto(`${BASE}/book/olmayan`, { waitUntil: 'networkidle' });
  expect(await waitH1(page, 'Bu hizmet seçili salonda yapılmıyor.'), 'olmayan hizmet: açık bir mesaj');
  await page.context().close();
}
if (run('flows')) {
  // Desktop, side by side: book on the left, the appointment lands in the salon's book on the right.
  const page = await newPage(1440, 900);
  await open(page, '/', 'tr', 'light');
  await page.getByRole('link', { name: /^(Bugün|Yarın|Pzt|Sal|Çar|Per|Cum|Cmt|Paz) \d{2}\.\d{2}$/ }).first().click();
  await page.getByRole('button', { name: 'Devam' }).click();
  await page.getByRole('button', { name: 'Randevuyu onayla' }).click();
  expect(await waitH1(page, 'Randevunuz alındı'), 'yan yana: randevu alındı');
  expect(await visible(page.getByText('Randevu salonun defterine de düştü.')), 'yan yana: "defterine de düştü" notu');
  expect(await visible(page.getByText('Yeni · uygulamadan')), 'yan yana: yeni randevu sağdaki defterde işaretli');
  await page.context().close();
}
if (run('flows')) {
  // Cancel (phone): the brow appointment is free to cancel, and the slot goes to Mina T. on the waitlist.
  const page = await newPage(375, 812);
  await open(page, '/appointments', 'tr', 'light');
  await page.getByRole('button', { name: 'İptal et' }).first().click();
  const dlg = page.getByRole('dialog', { name: 'Randevuyu iptal et' });
  expect(await visible(dlg), 'iptal: onay sayfası açılıyor');
  expect(await visible(dlg.getByText(/Ücretsiz iptal için son saat:.*ücret alınmaz/)), 'iptal: son saatten önce ücretsiz olduğu yazıyor');
  await dlg.getByRole('button', { name: 'Randevuyu iptal et' }).click();
  expect(await visible(dlg.getByText(/teklif edildi: Mina T\./)), 'iptal: saat bekleme listesindeki Mina T. kişisine teklif edildi');
  await dlg.getByRole('button', { name: 'Kapat' }).click();
  await page.waitForTimeout(400);
  expect(await visible(page.getByText('Yaklaşan randevunuz yok.')), 'iptal sonrası yaklaşan randevu kalmıyor');
  expect(await visible(page.getByText('İptal edildi', { exact: true })), 'iptal edilen randevu "İptal edildi" diye listede');
  await page.reload({ waitUntil: 'networkidle' });
  expect(await visible(page.getByText('Yaklaşan randevunuz yok.')), 'iptal yenilemede kalıyor');
  await page.goto(`${BASE}/business/waitlist`, { waitUntil: 'networkidle' });
  const mina = page.getByRole('listitem').filter({ hasText: 'Mina T.' });
  expect(await visible(mina.getByText('Teklif edildi', { exact: true })), 'salon: bekleme listesinde Mina T. için canlı teklif');
  expect(await visible(mina.getByText(/dk kaldı/)), 'salon: teklifte kalan süre yazıyor');
  await page.context().close();
}
if (run('flows')) {
  // Move (phone): change the time of the brow appointment; the old one is listed as moved.
  const page = await newPage(375, 812);
  await open(page, '/appointments', 'tr', 'light');
  await page.getByRole('link', { name: 'Saati değiştir' }).first().click();
  expect(await waitH1(page, 'Kaş laminasyonu'), 'değiştir: saat seçimi açılıyor');
  expect(await visible(page.getByText(/^Değiştirdiğiniz randevu:/)), 'değiştir: eski randevu ve kuralı yazıyor');
  expect((await page.locator('[role="radio"][aria-checked="true"]', { hasText: 'June' }).count()) === 1, 'değiştir: aynı uzman seçili geliyor');
  await page.locator('[role="radio"]', { hasText: /^\d{2}\.\d{2}$/ }).first().click();
  await page.getByRole('button', { name: 'Devam' }).click();
  expect(await visible(page.getByText(/^Değiştirdiğiniz randevu:/)), 'değiştir: onayda da eski randevu yazıyor');
  await page.getByRole('button', { name: 'Randevuyu onayla' }).click();
  expect(await waitH1(page, 'Randevunuz değiştirildi'), 'değiştir: "Randevunuz değiştirildi"');
  await page.getByRole('link', { name: 'Randevularım' }).click();
  expect(await waitH1(page, 'Randevularım'), 'değiştir: Randevularım');
  expect((await page.getByText('Sıradaki randevunuz').count()) === 1, 'değiştir: tek yaklaşan randevu kalıyor');
  expect(await visible(page.getByText('Değiştirildi', { exact: true })), 'değiştir: eski randevu "Değiştirildi" diye listede');
  await page.context().close();
}
if (run('flows')) {
  // Desktop, side by side: cancelling on the left shows the freed slot and the offer in the book on the right.
  const page = await newPage(1440, 900);
  await open(page, '/', 'tr', 'light');
  await page.getByRole('button', { name: 'İptal et' }).first().click();
  await page.getByRole('dialog', { name: 'Randevuyu iptal et' }).getByRole('button', { name: 'Randevuyu iptal et' }).click();
  await page.getByRole('dialog', { name: 'Randevuyu iptal et' }).getByRole('button', { name: 'Kapat' }).click();
  expect(await visible(page.getByText('Teklif edildi: Mina T.')), 'yan yana: iptal edilen saat defterde teklifle görünüyor');
  await page.context().close();
}
if (run('flows')) {
  // English times: "10 AM – 9 PM" with a no-break space; Turkish: "10.00 – 21.00".
  const page = await newPage(1440, 900);
  await open(page, '/salons/williamsburg', 'en', 'light');
  const body = await page.evaluate(() => document.body.innerText);
  expect(body.includes('10 AM – 9 PM') && !/\d00A0/.test(body), 'İngilizce saatler "10 AM – 9 PM" biçiminde (AM/PM bölünmeden)');
  await open(page, '/salons/williamsburg', 'tr', 'light');
  expect((await page.evaluate(() => document.body.innerText)).includes('10.00 – 21.00'), 'Türkçe saatler "10.00 – 21.00" biçiminde');
  await page.context().close();
}
if (run('flows')) {
  // Salons: six cards, a salon page, choosing a salon carries over to the booking screen and survives a reload.
  const page = await newPage(375, 812);
  await open(page, '/salons', 'tr', 'light');
  expect((await page.locator('main [role="list"]').first().locator(':scope > [role="listitem"]').count()) === 6, 'salonlar: 6 salon kartı');
  expect((await page.getByRole('button', { name: /salonu, / }).count()) === 6, 'harita: 6 salon iğnesi');
  await page.getByRole('button', { name: /^Astoria salonu/ }).click();
  expect(await visible(page.getByRole('link', { name: 'Salonu gör' })), 'harita: iğneye dokununca salon alt sayfada öne çıkıyor');
  const sheet = page.getByRole('region', { name: 'Salon listesi' });
  const h0 = (await sheet.boundingBox()).height;
  await page.getByRole('button', { name: 'Listeyi büyüt' }).click();
  await page.waitForTimeout(600);
  expect((await sheet.boundingBox()).height > h0 + 100, 'alt sayfa: düğmeyle büyüyor');
  await page.getByRole('link', { name: /Long Island City/ }).click();
  expect(await waitH1(page, 'Long Island City'), 'salonlar: karttan salon sayfası açılıyor');
  expect(await visible(page.getByText('Uzmanlar · 6')), 'salon sayfası: 6 uzman listeleniyor');
  await page.getByRole('button', { name: 'Bu salonu seç' }).click();
  expect(await visible(page.getByText('Seçili salonunuz')), 'salon seçilince "Seçili salonunuz" görünüyor');
  await page.getByRole('link', { name: 'Bu salonda randevu al' }).click();
  await page.waitForURL((u) => u.pathname === '/');
  expect(await visible(page.getByText('Vernon Blvd & 48th Ave')), 'seçilen salon randevu ekranının başlığında');
  await page.reload({ waitUntil: 'networkidle' });
  expect(await visible(page.getByText('Vernon Blvd & 48th Ave')), 'seçilen salon yenilemede kalıyor');
  await page.goto(`${BASE}/salons/olmayan`, { waitUntil: 'networkidle' });
  expect(await waitH1(page, 'Bu salon bulunamadı.'), 'olmayan salon: "Bu salon bulunamadı."');
  await page.context().close();
}
if (run('flows')) {
  // Desktop: no side menu; the top bar; side by side by default; view switch; salon picker.
  const page = await newPage(1440, 900);
  await open(page, '/', 'tr', 'light');
  expect(!page.url().includes('lang='), 'adresteki ?lang= uygulanıp adresten siliniyor');
  const banner = page.getByRole('banner');
  expect((await banner.getByRole('radio', { name: 'Yan yana' }).getAttribute('aria-checked')) === 'true', 'masaüstü: varsayılan görünüm "Yan yana"');
  expect(await visible(page.getByText('Salon modu')), 'yan yana: salon defteri sağda görünüyor');
  expect(await visible(page.getByText(/\d+ randevu/)), 'yan yana: defterde randevular var');
  expect(await visible(page.getByRole('contentinfo').getByText('© 2026 flouHAN Software. Tüm hakları saklıdır.')), 'masaüstü: telif satırı hep görünüyor');
  expect(await visible(banner.getByRole('link', { name: 'Konsept çalışma' })), 'masaüstü: üst çubukta konsept bağlantısı');
  expect((await page.getByRole('navigation', { name: 'Ana menü' }).count()) === 0, 'masaüstünde sol menü yok');
  await page.getByRole('tab', { name: 'Bekleme' }).click();
  expect(await visible(page.getByText('Teklif edildi', { exact: true })), 'yan yana: salon bölümleri sağ bölmede değişiyor');
  await banner.getByRole('radio', { name: 'Salon' }).click();
  await page.waitForURL('**/business/waitlist');
  expect((await page.getByRole('navigation', { name: 'Uygulama menüsü' }).count()) === 0, 'görünüm "Salon": yalnız salon');
  await banner.getByRole('radio', { name: 'Müşteri' }).click();
  await page.waitForURL((u) => u.pathname === '/');
  expect(!(await page.getByText('Salon modu').isVisible().catch(() => false)), 'görünüm "Müşteri": yalnız müşteri uygulaması');
  await banner.getByRole('button', { name: /Salon seçin: West Village/ }).click();
  await page.getByRole('radio', { name: /Astoria/ }).click();
  expect(await visible(page.getByText('30th Ave & 33rd St')), 'salon seçici: seçilen salon ekrana geliyor');
  await banner.getByRole('button', { name: 'English', exact: true }).click();
  expect(await waitH1(page, 'Book'), 'üst çubuk: dil düğmesi');
  await banner.getByRole('button', { name: 'Switch to dark theme' }).click();
  await page.waitForTimeout(200);
  expect((await page.evaluate(() => getComputedStyle(document.body).backgroundColor)) === 'rgb(21, 10, 14)', 'üst çubuk: tema düğmesi');
  // Keyboard: the first Tab reaches the skip link, Enter moves focus to the screen heading.
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[role="heading"][aria-level="1"]');
  await page.keyboard.press('Tab');
  const first = await page.evaluate(() => document.activeElement?.textContent);
  expect(first === 'Skip to content', `klavye: ilk Tab "Skip to content" (${first})`);
  await page.keyboard.press('Enter');
  expect((await page.evaluate(() => document.activeElement?.getAttribute('aria-level'))) === '1', 'klavye: Enter odağı ekran başlığına taşıyor');
  await page.goto(`${BASE}/olmayan-sayfa`, { waitUntil: 'networkidle' });
  expect(await waitH1(page, 'This page doesn’t exist'), 'olmayan adres: "Bu sayfa yok"');
  await page.context().close();
}
if (run('flows')) {
  const page = await newPage(1024, 768);
  await open(page, '/', 'tr', 'light');
  const banner = page.getByRole('banner');
  expect((await banner.getByRole('radio').count()) === 2, 'tablet: görünüm seçiminde Müşteri ve Salon');
  await banner.getByRole('radio', { name: 'Salon' }).click();
  await page.waitForURL('**/business');
  expect(await waitH1(page, 'West Village'), 'tablet: salon modu');
  await page.context().close();
}


if (run('flows')) {
  // The big Gloock time never breaks or gets cut, even "12:00 PM" on a 320 px phone.
  const bigTimes = (page) =>
    page.evaluate(() =>
      [...document.querySelectorAll('div[dir="auto"]')]
        .filter((e) => /\d:\d\d\s?(AM|PM)/.test(e.textContent) && parseFloat(getComputedStyle(e).fontSize) >= 36)
        .map((e) => ({ t: e.textContent, lines: Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)), cut: e.scrollWidth > e.clientWidth + 1 })),
    );
  for (const w of [320, 360]) {
    const page = await newPage(w, 740);
    await open(page, '/', 'en', 'light');
    await page.getByRole('link', { name: /^(Today|Tomorrow|Mon|Tue|Wed|Thu|Fri|Sat|Sun)[, ]/ }).first().click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Confirm appointment' }).waitFor();
    await page.waitForTimeout(300);
    const review = await bigTimes(page);
    await page.getByRole('button', { name: 'Confirm appointment' }).click();
    await page.getByRole('heading', { name: 'You’re booked' }).waitFor();
    await page.waitForTimeout(400);
    const done = await bigTimes(page);
    const all = [...review, ...done];
    expect(all.length >= 2 && all.every((x) => x.lines === 1 && !x.cut), `${w} px (en): büyük saat tek satırda ve kesilmeden ${all.map((x) => `${x.t}=${x.lines}${x.cut ? ' kesik' : ''}`).join(', ')}`);
    await page.context().close();
  }
}

// 3. The salon's own actions: appointment details and no-shows, giving a freed slot to someone
// waiting, the week at a glance, and time off.
if (run('salon')) log('— 3. Salonun işlemleri');
if (run('salon')) {
  // The freed slot sits on a coming day: the guide's "Open the book" takes the visitor straight to it.
  const page = await newPage(375, 812);
  await open(page, '/guide', 'tr', 'light');
  await page.getByRole('button', { name: 'Defteri aç' }).click();
  await page.waitForURL('**/business');
  const book = page.getByRole('region', { name: 'Randevu defteri, yana kaydırılabilir' });
  const view = page.getByRole('radiogroup', { name: 'Defter görünümü' });
  expect((await view.getByRole('radio', { name: 'Gün' }).getAttribute('aria-checked')) === 'true', 'defter: Gün/Hafta seçici, Gün seçili');
  // Freed slot → give it to someone on the waitlist.
  const freed = book.getByRole('button', { name: /^Boşaldı · / });
  expect(await visible(freed), 'defter: boşalan saat dokunulabilir');
  await freed.first().click();
  const fs = page.getByRole('dialog', { name: /^Boşalan saat · / });
  expect(await visible(fs), 'boşalan saat: alt sayfa açılıyor');
  expect(await visible(fs.getByRole('button', { name: 'Randevu ver: Nadia H.' })), 'boşalan saat: teklif edilen Nadia H. listenin başında');
  await axeCheck(page, 'boşalan saat alt sayfası');
  await fs.getByRole('button', { name: 'Randevu ver: Nadia H.' }).click();
  expect(await visible(fs.getByText('Randevu verildi: Nadia H.')), 'boşalan saat: "Randevu verildi: Nadia H."');
  await fs.getByRole('button', { name: 'Kapat' }).click();
  await page.waitForTimeout(400);
  expect((await book.getByRole('button', { name: /^Boşaldı · / }).count()) === 0, 'defter: verilen boş saat artık boş görünmüyor');
  expect(await visible(book.getByRole('button', { name: /^Nadia H\., .*Bekleme listesinden$/ })), 'defter: Nadia H. randevusu "Bekleme listesinden" işaretli');
  await page.getByRole('tab', { name: 'Bekleme' }).click();
  await page.waitForURL('**/business/waitlist');
  const nadia = page.getByRole('listitem').filter({ hasText: 'Nadia H.' });
  expect(await visible(nadia.getByText('Randevuya geçti', { exact: true })), 'bekleme listesi: Nadia H. "Randevuya geçti"');
  await page.reload({ waitUntil: 'networkidle' });
  expect(await visible(page.getByRole('listitem').filter({ hasText: 'Nadia H.' }).getByText('Randevuya geçti', { exact: true })), 'verilen randevu yenilemede kalıyor');
  // No-show: only once the time has come; then it can be undone.
  await page.getByRole('tab', { name: 'Defter' }).click();
  await page.waitForURL((u) => u.pathname === '/business');
  await book.waitFor();
  await book.getByRole('button').first().click();
  let dlg = page.getByRole('dialog').first();
  expect(await visible(dlg.getByText(/Randevu saati gelmeden/)), 'gelecekteki randevu: "gelmedi" işaretlenemiyor, nedeni yazıyor');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Önceki gün' }).click();
    if (await book.isVisible().catch(() => false)) {
      const past = await book.getByRole('button').count();
      if (past) break;
    }
  }
  const first = book.locator('[role="button"]:not([aria-label*="Gelmedi"]):not([aria-label*="Uygulamadan"]):not([aria-label*="Bekleme listesinden"])').first();
  const name0 = (await first.getAttribute('aria-label')) ?? '';
  const marked = book.locator('[aria-label="' + name0 + ', Gelmedi"]');
  await first.click();
  dlg = page.getByRole('dialog', { name: name0.split(',')[0] });
  expect(await visible(dlg.getByText('Nereden')), `randevu ayrıntısı: hizmet, zaman, uzman, nereden, durum (${name0})`);
  await axeCheck(page, 'randevu ayrıntısı');
  await dlg.getByRole('button', { name: 'Gelmedi olarak işaretle' }).click();
  await page.waitForTimeout(400);
  expect(await visible(marked), 'gelmedi: defterde işaretli');
  await marked.click();
  await page.getByRole('dialog').first().getByRole('button', { name: 'Gelmedi işaretini kaldır' }).click();
  await page.waitForTimeout(400);
  expect((await marked.count()) === 0 && (await visible(book.locator('[aria-label="' + name0 + '"]'))), 'gelmedi işareti geri alınabiliyor');
  // Week at a glance.
  await view.getByRole('radio', { name: 'Hafta' }).click();
  const cells = page.getByRole('button', { name: /: %\d+ dolu, \d+ randevu$/ });
  expect((await cells.count()) > 10, `hafta: uzman × gün doluluk kutuları (${await cells.count()})`);
  expect(await visible(page.getByRole('button', { name: 'Sonraki hafta' })), 'hafta: haftalar arasında gezinme');
  await page.screenshot({ path: join(OUT, 'p5-375-hafta.png') });
  await axeCheck(page, 'hafta görünümü');
  const cellName = (await cells.first().getAttribute('aria-label')) ?? '';
  await cells.first().click();
  expect((await view.getByRole('radio', { name: 'Gün' }).getAttribute('aria-checked')) === 'true' && (await visible(book)), `hafta: kutuya dokununca o gün açılıyor (${cellName.split(':')[0]})`);
  // Time off: added at the desk, shown in the week and the book, and removable.
  await page.getByRole('tab', { name: 'Saatler' }).click();
  await page.waitForURL('**/business/hours');
  await page.getByRole('button', { name: 'İzin ekle: June Okafor' }).click();
  const lv = page.getByRole('dialog', { name: 'İzin ekle · June Okafor' });
  expect(await visible(lv), 'izin: alt sayfa açılıyor');
  expect((await lv.getByRole('radiogroup', { name: 'Başlangıç' }).getByRole('radio').count()) === 14, 'izin: önümüzdeki 14 günden başlangıç seçiliyor');
  await lv.getByRole('radio', { name: '2 gün' }).click();
  await lv.getByRole('radio', { name: 'Eğitim' }).click();
  expect(await visible(lv.getByText(/Bu günlerde (\d+ randevu var|randevu yok)/)), 'izin: o günlerdeki randevu sayısı yazıyor');
  await page.screenshot({ path: join(OUT, 'p5-375-izin.png') });
  await axeCheck(page, 'izin alt sayfası');
  await lv.getByRole('button', { name: 'İzni kaydet' }).click();
  expect(await visible(lv.getByText(/^İzin eklendi\./)), 'izin: kaydedildi');
  await lv.getByRole('button', { name: 'Kapat' }).last().click();
  await page.waitForTimeout(400);
  expect(await visible(page.getByRole('button', { name: 'Kaldır: June Okafor' })), 'izin: "Eklenen izinler" listesinde');
  await page.getByRole('tab', { name: 'Defter' }).click();
  await page.waitForURL((u) => u.pathname === '/business');
  await view.getByRole('radio', { name: 'Hafta' }).click();
  const june = page.getByRole('button', { name: /^June, .*: İzinli$/ });
  let seen = await june.count();
  if (!seen) {
    await page.getByRole('button', { name: 'Sonraki hafta' }).click();
    seen = await june.count();
  }
  expect(seen >= 1, `izin: hafta görünümünde June "İzin" (${seen} gün)`);
  await june.first().click();
  expect(await visible(page.getByText(/June · İzinde: yeni randevu alınmıyor/)), 'izin: o günün defterinde not ve "İzinli" işareti');
  await page.screenshot({ path: join(OUT, 'p5-375-izinli-gun.png') });
  await page.getByRole('tab', { name: 'Saatler' }).click();
  await page.getByRole('button', { name: 'Kaldır: June Okafor' }).click();
  expect((await page.getByText('Eklenen izinler').count()) === 0, 'izin: kaldırılabiliyor');
  if (page.errors.length) fail('konsol: ' + page.errors.join(' | '));
  await page.context().close();
}
if (run('salon')) {
  // Desktop, side by side: the salon's sheets and the week view beside the client app.
  const page = await newPage(1440, 900);
  await open(page, '/guide', 'en', 'dark');
  await page.getByRole('button', { name: 'Open the book' }).click();
  const book = page.getByRole('region', { name: 'Appointment book, scrolls sideways' });
  await book.getByRole('button', { name: /^Freed up · / }).first().click();
  const fs = page.getByRole('dialog', { name: /^Freed slot · / });
  expect(await visible(fs.getByRole('button', { name: 'Book them in: Nadia H.' })), 'masaüstü (en): boşalan saat alt sayfası');
  await page.screenshot({ path: join(OUT, 'p5-1440-en-dark-bosalan.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  await page.getByRole('radiogroup', { name: 'Book view' }).getByRole('radio', { name: 'Week' }).click();
  expect((await page.getByRole('button', { name: /: \d+% booked, \d+ appointments$/ }).count()) > 10, 'masaüstü (en): hafta görünümü');
  await page.screenshot({ path: join(OUT, 'p5-1440-en-dark-hafta.png') });
  const a = await page.evaluate(audit, false);
  expect(!a.pageOverflow && !a.small.length && !a.cut.length, `masaüstü hafta: taşma, küçük ya da kesik yazı yok ${[...a.small, ...a.cut].slice(0, 3).join('; ')}`);
  if (page.errors.length) fail('konsol: ' + page.errors.join(' | '));
  await page.context().close();
}
if (run('salon')) {
  const page = await newPage(1440, 900);
  await open(page, '/business', 'tr', 'light');
  await page.getByRole('region', { name: 'Randevu defteri, yana kaydırılabilir' }).getByRole('button').nth(2).click();
  await page.getByRole('dialog').waitFor();
  await page.waitForTimeout(600);
  await page.screenshot({ path: join(OUT, 'p5-1440-tr-light-ayrinti.png') });
  await page.context().close();
}
if (run('salon')) {
  // A mouse wheel only goes up and down: when the stylists don't fit beside the client app, the
  // arrows must reach the last column; on a wide screen every column fits and there are no arrows.
  const page = await newPage(1280, 900);
  await open(page, '/', 'tr', 'dark');
  const book = page.getByRole('region', { name: 'Randevu defteri, yana kaydırılabilir' });
  const right = page.getByRole('button', { name: 'Sağdaki uzmanları göster' });
  const left = page.getByRole('button', { name: 'Soldaki uzmanları göster' });
  expect(await visible(right), '1280 yan yana: defter sığmıyor, sağa kaydırma düğmesi görünüyor');
  expect((await left.getAttribute('aria-disabled')) === 'true', '1280 yan yana: başta sol düğme kapalı');
  for (let i = 0; i < 5 && (await right.getAttribute('aria-disabled')) !== 'true'; i++) {
    await right.click();
    await page.waitForTimeout(700);
  }
  const e = await book.evaluate((r) => ({ at: r.scrollLeft, max: r.scrollWidth - r.clientWidth }));
  expect(e.max > 0 && e.at >= e.max - 1, `1280 yan yana: düğmeyle defterin son uzmanına gelindi (${Math.round(e.at)}/${e.max})`);
  expect((await left.getAttribute('aria-disabled')) !== 'true', '1280 yan yana: sonda sol düğme açık');
  // Scrolled down the day, the names and the arrows stay at the top of the pane, and the names strip
  // moves with the columns under it.
  const strip = await page.evaluate(() => {
    const body = document.querySelector('[aria-label="Randevu defteri, yana kaydırılabilir"]');
    let pane = body.parentElement;
    while (pane && !['auto', 'scroll'].includes(getComputedStyle(pane).overflowY)) pane = pane.parentElement;
    pane.scrollTop = 700;
    return new Promise((done) =>
      setTimeout(() => {
        const name = [...document.querySelectorAll('div')].find((d) => d.textContent === 'Bea' && !d.children.length);
        let head = name.parentElement;
        while (head && getComputedStyle(head).overflowX !== 'auto') head = head.parentElement;
        const arrow = document.querySelector('[aria-label="Sağdaki uzmanları göster"]').getBoundingClientRect();
        const top = pane.getBoundingClientRect().top;
        done({ name: name.getBoundingClientRect().top - top, arrow: arrow.top - top, head: head.scrollLeft, body: body.scrollLeft });
      }, 500),
    );
  });
  expect(strip.name >= 0 && strip.name < 200 && strip.arrow >= 0 && strip.arrow < 120, `1280 yan yana: aşağı kaydırınca uzman adları ve oklar üstte kalıyor (ad ${Math.round(strip.name)}, ok ${Math.round(strip.arrow)} px)`);
  expect(Math.abs(strip.head - strip.body) <= 1, `1280 yan yana: ad şeridi sütunlarla birlikte kayıyor (${strip.head}/${strip.body})`);
  await book.evaluate((r) => (r.scrollLeft = 20));
  await page.waitForTimeout(500);
  const back = await page.evaluate(() => {
    const name = [...document.querySelectorAll('div')].find((d) => d.textContent === 'Bea' && !d.children.length);
    let head = name.parentElement;
    while (head && getComputedStyle(head).overflowX !== 'auto') head = head.parentElement;
    return head.scrollLeft;
  });
  expect(Math.abs(back - 20) <= 1, `1280 yan yana: sütunlar kayınca ad şeridi de kayıyor (${back})`);
  const hour = await page.getByText('10.00', { exact: true }).first().boundingBox();
  const area = await book.boundingBox();
  expect(hour && area && hour.x + hour.width <= area.x + 1, '1280 yan yana: saatler kaydırırken solda sabit kalıyor');
  await page.screenshot({ path: join(OUT, 'p5-1280-tr-dark-kaydirma.png') });
  await page.getByRole('radiogroup', { name: 'Defter görünümü' }).getByRole('radio', { name: 'Hafta' }).click();
  await page.getByRole('button', { name: /: %\d+ dolu, \d+ randevu$/ }).first().waitFor();
  const w = await book.evaluate((r) => r.scrollWidth - r.clientWidth);
  expect(w <= 1 && (await page.getByRole('button', { name: 'Sonraki günleri göster' }).count()) === 0, `1280 hafta: yedi gün sığıyor, kaydırma düğmesi yok (taşan ${w} px)`);
  if (page.errors.length) fail('konsol: ' + page.errors.join(' | '));
  await page.context().close();
  const wide = await newPage(1920, 1000);
  await open(wide, '/', 'tr', 'dark');
  await wide.getByRole('region', { name: 'Randevu defteri, yana kaydırılabilir' }).waitFor();
  await wide.waitForTimeout(300);
  expect((await wide.getByRole('button', { name: 'Sağdaki uzmanları göster' }).count()) === 0, '1920 yan yana: bütün uzmanlar sığıyor, kaydırma düğmesi yok');
  await wide.context().close();
}

if (run('salon')) {
  // A slot the visitor cancelled: the person it was offered to leads the list and can be booked in by hand.
  const page = await newPage(1440, 900);
  await open(page, '/', 'tr', 'light');
  await page.getByRole('button', { name: 'İptal et' }).first().click();
  const dlg = page.getByRole('dialog', { name: 'Randevuyu iptal et' });
  await dlg.getByRole('button', { name: 'Randevuyu iptal et' }).click();
  await dlg.getByRole('button', { name: 'Kapat' }).click();
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: /^Boşaldı · .*Teklif edildi: Mina T\./ }).click();
  const fs = page.getByRole('dialog', { name: /^Boşalan saat · / });
  const top = fs.getByRole('listitem').first();
  expect((await visible(top.getByText('Mina T.', { exact: true }))) && (await visible(top.getByText('Teklif edildi', { exact: true }))), 'iptal edilen saat: teklif alan Mina T. listenin başında, "Teklif edildi"');
  await fs.getByRole('button', { name: 'Randevu ver: Mina T.' }).click();
  expect(await visible(fs.getByText('Randevu verildi: Mina T.')), 'iptal edilen saat Mina T. kişisine elle verilebiliyor');
  if (page.errors.length) fail('konsol: ' + page.errors.join(' | '));
  await page.context().close();
}

// 4. First visit, the guide and "About this project".
if (run('intro')) log('— 4. İlk ziyaret, rehber ve "Bu proje hakkında"');
if (run('intro')) {
  // Desktop, first visit: the product opens at once, the swatch tag hangs from the concept label.
  const page = await newPage(1440, 900, true);
  await open(page, '/', 'tr', 'light');
  const tag = page.getByRole('region', { name: 'Tanıtım kartı' });
  expect(await visible(tag), 'ilk ziyaret (masaüstü): tanıtım kartı görünüyor');
  expect(await visible(tag.getByText('Müşteri randevu alır, salon defterinde görür.')), 'kart: uygulamanın amacı tek cümlede');
  expect(await visible(tag.getByText(/^Önce şunu deneyin: soldan bir saat seçip/)), 'kart: yan yanada önce ne denenecek');
  expect(await visible(page.getByRole('region', { name: 'Randevu defteri, yana kaydırılabilir' })), 'ilk ziyaret: ürün kartın arkasında hemen açık (defter görünüyor)');
  const box = await tag.boundingBox();
  expect(box && box.x >= 0 && box.x + box.width <= 1440 && box.y + box.height <= 900, `kart ekranın içinde (${box && Math.round(box.x)},${box && Math.round(box.y)} · ${box && Math.round(box.width)}×${box && Math.round(box.height)})`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(OUT, 'p6-1440-tr-light-kart.png') });
  await axeCheck(page, 'tanıtım kartı (masaüstü)');
  const a = await page.evaluate(audit, false);
  expect(!a.small.length && !a.cut.length, `kart: 14 px altı ya da kesik yazı yok ${[...a.small, ...a.cut].slice(0, 3).join('; ')}`);
  await tag.getByRole('button', { name: 'Kartı kapat' }).click();
  expect(!(await tag.isVisible().catch(() => false)), 'kart kapatılabiliyor');
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('[role="heading"][aria-level="1"]');
  await page.waitForTimeout(400);
  expect((await page.getByRole('region', { name: 'Tanıtım kartı' }).count()) === 0, 'kapatılan kart yenilemede geri gelmiyor');
  if (page.errors.length) fail('konsol: ' + page.errors.join(' | '));
  await page.context().close();
}
if (run('intro')) {
  // Tablet and English dark, first visit.
  const page = await newPage(1024, 768, true);
  await open(page, '/', 'en', 'dark');
  const tag = page.getByRole('region', { name: 'Introduction' });
  expect(await visible(tag.getByText('A client books, and the salon sees it in its book.')), 'tablet (en): kart İngilizce');
  const box = await tag.boundingBox();
  expect(box && box.x >= 0 && box.x + box.width <= 1024 && box.y + box.height <= 768, 'tablet: kart ekranın içinde');
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(OUT, 'p6-1024-en-dark-kart.png') });
  await page.context().close();
}
if (run('intro')) {
  // Phone, first visit: a small tag above the comb bar; the guide from it.
  const page = await newPage(375, 812, true);
  await open(page, '/', 'tr', 'light');
  const tag = page.getByRole('region', { name: 'Tanıtım kartı' });
  expect(await visible(tag), 'ilk ziyaret (telefon): tanıtım kartı görünüyor');
  const box = await tag.boundingBox();
  expect(box && box.height <= 812 / 3, `telefon: kart ekranın üçte birini geçmiyor (${box && Math.round(box.height)} px)`);
  expect(await visible(page.getByRole('navigation', { name: 'Uygulama menüsü' })), 'telefon: tarak çubuğu kartın altında görünüyor');
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(OUT, 'p6-375-tr-light-kart.png') });
  const a = await page.evaluate(audit, true);
  expect(!a.pageOverflow && !a.small.length && !a.cut.length && !a.tiny.length, `telefon kartı: taşma, küçük yazı, kesik yazı, küçük hedef yok ${[...a.small, ...a.cut, ...a.tiny].slice(0, 3).join('; ')}`);
  await axeCheck(page, 'tanıtım kartı (telefon)');
  await tag.getByRole('link', { name: 'Nasıl kullanılır' }).click();
  expect(await waitH1(page, 'Nasıl kullanılır'), 'karttan rehber açılıyor');
  expect((await page.getByRole('region', { name: 'Tanıtım kartı' }).count()) === 0, 'rehber açılınca kart kalkıyor');
  // The guide: screens, four tries with what to look for, notes.
  expect((await page.getByText('Neye bakın', { exact: true }).count()) === 4, 'rehber: 4 deneme, her birinde "Neye bakın"');
  expect(await visible(page.getByText('Salon tarafı', { exact: true })), 'rehber: müşteri ve salon ekranları anlatılıyor');
  expect(await visible(page.getByText(/sağ alttaki “E” düğmesiyle/)), 'rehber (telefon): salona nasıl geçileceği yazıyor');
  await page.getByRole('button', { name: 'Randevularım' }).click();
  expect(await waitH1(page, 'Randevularım'), 'rehber: "Randevularım" denemesi ekranı açıyor');
  await page.goto(`${BASE}/guide`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[role="heading"][aria-level="1"]');
  await page.getByRole('button', { name: 'Defteri aç' }).click();
  await page.waitForURL('**/business');
  expect(await waitH1(page, 'West Village'), 'rehber: "Defteri aç" salonun defterini açıyor');
  expect(await visible(page.getByRole('button', { name: /^Boşaldı · / })), 'rehber: "Defteri aç" boşalan saatin olduğu günü açıyor');
  await page.getByRole('button', { name: 'Hesabım: Elif Demir' }).click();
  const acct = page.getByRole('dialog', { name: 'Hesabım' });
  expect(await visible(acct.getByRole('link', { name: 'Nasıl kullanılır' })) && (await visible(acct.getByRole('link', { name: 'Bu proje hakkında' }))), 'Hesabım: rehber ve "Bu proje hakkında" menüde');
  if (page.errors.length) fail('konsol: ' + page.errors.join(' | '));
  await page.context().close();
}
if (run('intro')) {
  // Phone, first visit, straight into booking: the card stays out of the flow's way.
  const page = await newPage(375, 812, true);
  await open(page, '/', 'tr', 'light');
  await page.getByRole('link', { name: /^(Bugün|Yarın|Pzt|Sal|Çar|Per|Cum|Cmt|Paz) \d{2}\.\d{2}$/ }).first().click();
  await page.getByRole('button', { name: 'Devam' }).click();
  await page.getByRole('button', { name: 'Randevuyu onayla' }).waitFor();
  expect((await page.getByRole('region', { name: 'Tanıtım kartı' }).count()) === 0, 'ilk ziyaret: randevu akışında tanıtım kartı yok, onay düğmesi açık');
  await page.context().close();
}
if (run('intro')) {
  // Reset: a cancelled appointment comes back.
  const page = await newPage(375, 812);
  await open(page, '/appointments', 'tr', 'light');
  await page.getByRole('button', { name: 'İptal et' }).first().click();
  const dlg = page.getByRole('dialog', { name: 'Randevuyu iptal et' });
  await dlg.getByRole('button', { name: 'Randevuyu iptal et' }).click();
  await dlg.getByRole('button', { name: 'Kapat' }).click();
  await page.waitForTimeout(400);
  await page.goto(`${BASE}/guide`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[role="heading"][aria-level="1"]');
  await page.getByRole('button', { name: 'Demoyu sıfırla' }).click();
  await page.getByRole('button', { name: 'Evet, sıfırla' }).click();
  expect(await visible(page.getByText('Demo ilk hâline döndü.')), 'rehber: demo iki adımda sıfırlanıyor');
  await page.goto(`${BASE}/appointments`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[role="heading"][aria-level="1"]');
  expect((await page.getByText('Sıradaki randevunuz').count()) === 1 && (await page.getByText('Yaklaşan randevunuz yok.').count()) === 0, 'sıfırlama: iptal edilen randevu geri geldi');
  await page.context().close();
}
if (run('intro')) {
  // Desktop: the guide's salon tries work in the pane beside it; About opens from the salon view too.
  const page = await newPage(1440, 900);
  await open(page, '/guide', 'tr', 'light');
  await page.getByRole('button', { name: 'Saatler' }).click();
  await page.waitForTimeout(300);
  expect((await page.getByRole('tab', { name: 'Saatler' }).getAttribute('aria-selected')) === 'true' && page.url().includes('/guide'), 'yan yana: rehberdeki "Saatler" sağdaki bölmeyi açıyor, rehber yerinde');
  const banner = page.getByRole('banner');
  await banner.getByRole('radio', { name: 'Salon' }).click();
  await page.waitForURL('**/business/hours');
  await banner.getByRole('button', { name: 'Hesabım: Elif Demir' }).click();
  await page.getByRole('dialog', { name: 'Hesabım' }).getByRole('link', { name: 'Bu proje hakkında' }).click();
  expect(await waitH1(page, 'Bu proje hakkında'), 'salon görünümünden "Bu proje hakkında" açılıyor');
  await page.waitForTimeout(500);
  expect(page.url().includes('/about') && (await page.getByRole('navigation', { name: 'Uygulama menüsü' }).count()) === 0, 'salon görünümünde sayfa yerinde kalıyor, müşteri menüsü yok');
  await page.context().close();
}
if (run('intro')) {
  // About this project: every part of golden rule 5, in both languages.
  for (const [lang, theme, w, h, names] of [
    ['tr', 'light', 375, 812, ['Nasıl kullanılır', 'Bu projede yapılan işler', 'Diller ve araçlar', 'Bu yapıyla neler yapılabilir', 'Lisans']],
    ['en', 'dark', 1440, 900, ['How to use it', 'What was built', 'Languages and tools', 'What this can be used for', 'Licence']],
  ]) {
    const page = await newPage(w, h);
    await open(page, '/about', lang, theme);
    const heads = await page.locator('[role="heading"][aria-level="2"]').allTextContents();
    expect(names.every((n) => heads.includes(n)), `hakkında (${lang}): bölümler ${names.join(', ')}`);
    const body = await page.evaluate(() => document.body.innerText);
    expect(body.includes('TypeScript') && body.includes('Expo SDK 58') && body.includes('Playwright'), `hakkında (${lang}): diller ve araçlar`);
    expect(lang === 'tr' ? body.includes('izinsiz kopyalanamaz') && body.includes('© 2026 flouHAN Software. Tüm hakları saklıdır.') : body.includes('may not be copied') && body.includes('© 2026 flouHAN Software. All rights reserved.'), `hakkında (${lang}): lisans notu ve telif satırı`);
    expect(!/yapay zeka|artificial intelligence|\bAI\b|API/.test(body), `hakkında (${lang}): projede olmayan beceri (yapay zeka, API) yazılmıyor`);
    await page.getByRole('link', { name: lang === 'tr' ? 'Rehberin tamamı' : 'The full guide' }).click();
    expect(await waitH1(page, lang === 'tr' ? 'Nasıl kullanılır' : 'How it works'), `hakkında (${lang}): rehbere bağlantı`);
    await page.context().close();
  }
}

await browser.close();
server?.kill();
log(failures ? `\n${failures} sorun bulundu.` : '\nSorun bulunmadı.');
process.exit(failures ? 1 : 0);
