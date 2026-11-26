// Checks the seeded demo data for the mistakes a real salon would notice at once.
// Runs the app's own data code directly (Node strips the TypeScript types).
//   npm run data-check
import { deskLeaveOn, firstFree, slotsOn } from '../src/data/availability.ts';
import { closureOn } from '../src/data/holidays.ts';
import { salons } from '../src/data/salons.ts';
import { isOpen, salonDay, staffWindow } from '../src/data/schedule.ts';
import { freedSlot, myBookings, seedDay, statusOf, waitlist } from '../src/data/seed.ts';
import { families, priceRange, serviceById, services } from '../src/data/services.ts';
import { staff, staffOf } from '../src/data/staff.ts';
import { addDays, nyNow, weekday } from '../src/data/time.ts';
import { bookText } from '../src/i18n/book-text.ts';
import { businessText } from '../src/i18n/business-text.ts';
import { salonText } from '../src/i18n/salon-text.ts';
import { strings } from '../src/i18n/strings.ts';

let failures = 0;
const fail = (s) => {
  failures++;
  console.log('HATA  ' + s);
};
const ok = (s) => console.log('tamam ' + s);
const expect = (c, s) => (c ? ok(s) : fail(s));

// 1. Fixed data
expect(salons.length === 6, `6 salon (${salons.length})`);
expect(staff.length === 43, `43 uzman (${staff.length})`);
expect(new Set(staff.map((s) => s.id)).size === staff.length, 'uzman kimlikleri tekil');
expect(
  services.every((s) => s.name.tr && s.name.en && s.name.tr !== s.name.en.toLowerCase()),
  'her hizmetin ayrı Türkçe ve İngilizce adı var',
);
expect(services.every((s) => s.minutes % 15 === 0), 'hizmet süreleri 15 dakikanın katı');
const round = services.filter((s) => {
  const [a, b] = priceRange(s);
  return (a > 0 && a % 100 === 0) || (b > 0 && b % 100 === 0);
});
expect(round.length === 0, `yuvarlak uydurma fiyat yok ${round.map((s) => s.id).join(', ')}`);
expect(
  services.every((s) => typeof s.price === 'number' || (s.price.stilist < s.price.kidemli && s.price.kidemli < s.price.direktor)),
  'kademeli fiyatlar stilist < kıdemli < direktör',
);
for (const sal of salons) {
  const fams = new Set(staffOf(sal.id).flatMap((s) => s.families));
  const missing = ['kesim', 'renk', 'bakim', 'tirnak', 'kas'].filter((f) => !fams.has(f));
  expect(missing.length === 0, `${sal.name}: temel hizmet türlerinin hepsi var ${missing.join(',')}`);
  const bad = staffOf(sal.id).filter((st) => st.days.some((d) => !sal.hours[d]));
  expect(bad.length === 0, `${sal.name}: kimse salonun kapalı olduğu günde çalışmıyor ${bad.map((b) => b.id).join(',')}`);
}
// Turkish and English interface text have the same shape.
const shape = (o) => (typeof o === 'object' ? Object.keys(o).sort().map((k) => k + ':' + shape(o[k])).join('|') : Array.isArray(o) ? `[${o.length}]` : 's');
expect(shape(strings.tr) === shape(strings.en), 'TR ve EN arayüz metinlerinin anahtarları aynı');
for (const [n, o] of Object.entries({ salon: salonText, randevu: bookText, salonModu: businessText })) expect(shape(o.tr) === shape(o.en), `TR ve EN ${n} metinlerinin anahtarları aynı`);

// 2. Generated diary, for several "todays": Thanksgiving, Christmas Eve, an ordinary spring week, and now.
const now = nyNow();
const todays = [
  { today: '2026-11-26', nowMin: 9 * 60 },
  { today: '2026-12-24', nowMin: 11 * 60 + 20 },
  { today: '2027-03-16', nowMin: 14 * 60 + 5 },
  { today: now.day, nowMin: now.min },
];
for (const ctx of todays) {
  const tag = `bugün=${ctx.today}`;
  let overlaps = 0;
  let outside = 0;
  let onClosed = 0;
  let total = 0;
  let booked = 0;
  let capacity = 0;
  const occ = Array(7).fill(0).map(() => [0, 0]);
  for (let i = -60; i <= 21; i++) {
    const day = addDays(ctx.today, i);
    for (const st of staff) {
      const list = [...seedDay(st, day, ctx), ...myBookings(ctx).filter((b) => b.staffId === st.id && b.day === day)]
        .filter((b) => b.status !== 'cancelled')
        .sort((a, b) => a.start - b.start);
      const w = staffWindow(st, day, ctx.today);
      if (!w) {
        if (list.length) onClosed += list.length;
        continue;
      }
      const cap = w.end - w.start - (w.breakEnd - w.breakStart);
      let used = 0;
      for (let k = 0; k < list.length; k++) {
        const b = list[k];
        total++;
        used += b.minutes;
        if (b.start < w.start || b.start + b.minutes > w.end || (b.start < w.breakEnd && b.start + b.minutes > w.breakStart)) outside++;
        if (k && list[k - 1].start + list[k - 1].minutes > b.start) overlaps++;
        if (!['booked', 'done', 'noshow'].includes(statusOf(b, ctx))) fail(`${tag}: geçersiz durum ${b.id}`);
      }
      booked += used;
      capacity += cap;
      occ[weekday(day)][0] += used;
      occ[weekday(day)][1] += cap;
    }
  }
  expect(overlaps === 0, `${tag}: aynı uzmanda çakışan randevu yok (${total} randevu)`);
  expect(outside === 0, `${tag}: randevular çalışma saati ve mola dışında değil`);
  expect(onClosed === 0, `${tag}: kapalı günde ya da izinde randevu yok`);
  const pct = Math.round((booked / capacity) * 100);
  expect(pct >= 45 && pct <= 85, `${tag}: doluluk gerçekçi (%${pct})`);
  const sat = Math.round((occ[6][0] / occ[6][1]) * 100);
  const tue = Math.round((occ[2][0] / occ[2][1]) * 100);
  expect(sat > tue, `${tag}: cumartesi salı gününden dolu (%${sat} > %${tue})`);

  // Holidays: nothing bookable.
  const closed = closureOn(ctx.today);
  if (closed?.closed) {
    const any = salons.some((s) => slotsOn({ serviceId: 'kesim-fon', salonId: s.id, day: ctx.today, ctx }).length > 0);
    expect(!any, `${tag}: ${closed.name.tr} günü hiçbir salonda boş saat yok`);
  }
  if (closed && !closed.closed) {
    const late = salons.flatMap((s) => slotsOn({ serviceId: 'fon', salonId: s.id, day: ctx.today, ctx })).filter((x) => x.start + 45 > closed.closeAt);
    expect(late.length === 0, `${tag}: ${closed.name.tr} erken kapanışından sonra saat verilmiyor`);
  }

  // Every service each salon offers has three free times within three weeks, and none in the past.
  let missing = [];
  let past = 0;
  for (const sal of salons) {
    const fams = new Set(staffOf(sal.id).flatMap((s) => s.families));
    for (const s of services.filter((x) => fams.has(x.family))) {
      const f = firstFree({ serviceId: s.id, salonId: sal.id, ctx });
      if (f.length < 3) missing.push(`${sal.id}/${s.id}`);
      past += f.filter((x) => x.day < ctx.today || (x.day === ctx.today && x.start < ctx.nowMin + 60)).length;
    }
  }
  expect(missing.length === 0, `${tag}: her hizmetin her salonda 3 boş saati var ${missing.slice(0, 4).join(', ')}`);
  expect(past === 0, `${tag}: geçmişte ya da bir saatten yakın boş saat önerilmiyor`);

  // A free time really is free for the people listed.
  const sample = slotsOn({ serviceId: 'dip-boya-fon', salonId: 'west-village', day: addDays(ctx.today, 2), ctx });
  const clash = sample.some((sl) =>
    sl.staff.some((id) => seedDay(staff.find((s) => s.id === id), sl.day, ctx).some((b) => b.status !== 'cancelled' && sl.start < b.start + b.minutes && sl.start + 120 > b.start)),
  );
  expect(!clash, `${tag}: önerilen boş saatler dolu randevuyla çakışmıyor`);

  // No working day looks abandoned: at least a quarter of each stylist's working time is booked.
  const thin = [];
  for (const st of staff) {
    for (let i = -7; i < 14; i++) {
      const d = addDays(ctx.today, i);
      const w = staffWindow(st, d, ctx.today);
      if (!w) continue;
      const work = w.end - w.start - (w.breakEnd - w.breakStart);
      const booked = [...seedDay(st, d, ctx), ...myBookings(ctx).filter((b) => b.staffId === st.id && b.day === d)].reduce((n, b) => n + b.minutes, 0);
      if (booked < work * 0.25) thin.push(`${st.id} ${d}`);
    }
  }
  expect(thin.length === 0, `${tag}: hiçbir çalışma günü %25'ten boş değil ${thin.slice(0, 3).join(', ')}`);

  // Time off entered at the desk takes the stylist out of new free times on exactly those days.
  if (sample.length) {
    const who = sample[0].staff[0];
    const d0 = sample[0].day;
    const leaves = [{ id: 'x', staffId: who, from: addDays(d0, -1), days: 2, reason: 'annual' }];
    expect(deskLeaveOn(who, d0, leaves) && !deskLeaveOn(who, addDays(d0, 1), leaves) && !deskLeaveOn(who, addDays(d0, -2), leaves), `${tag}: izin aralığı başlangıç ve süreyle doğru hesaplanıyor`);
    const after = slotsOn({ serviceId: 'dip-boya-fon', salonId: 'west-village', day: d0, ctx, leaves });
    expect(after.every((sl) => !sl.staff.includes(who)), `${tag}: salonun eklediği izin o günkü boş saatlerden uzmanı çıkarıyor`);
  }

  // The visitor's own history and the waitlist demo.
  const mine = myBookings(ctx);
  expect(mine.filter((b) => b.day < ctx.today).length === 4 && mine.filter((b) => b.day >= ctx.today).length === 1, `${tag}: Elif’in 4 geçmiş, 1 yaklaşan randevusu var`);
  expect(mine.every((b) => staffWindow(staff.find((s) => s.id === b.staffId), b.day, ctx.today)), `${tag}: Elif’in randevuları uzmanın çalıştığı günlerde`);
  const f = freedSlot(ctx);
  const wl = waitlist('west-village', ctx);
  expect(f && wl.find((w) => w.state === 'offered')?.offer?.bookingId === f.id, `${tag}: boşalan saat bekleme listesinde teklif edilmiş`);
  expect(f && seedDay(staff.find((s) => s.id === f.staffId), f.day, ctx).find((b) => b.id === f.id)?.status === 'cancelled', `${tag}: boşalan randevu günlükte iptal görünüyor`);
}

// 3. Stable: the same day gives the same diary.
const ctx = todays[0];
const a = JSON.stringify(seedDay(staff[0], '2026-11-28', ctx));
const b = JSON.stringify(seedDay(staff[0], '2026-11-28', { ...ctx }));
expect(a === b && a.length > 2, 'aynı gün her seferinde aynı randevuları veriyor');

// Summary for the record
const wv = (day) => staffOf('west-village').reduce((n, st) => n + seedDay(st, day, ctx).length, 0);
console.log(
  `\nÖzet (bugün 26 Kas 2026): West Village, 28 Kas cumartesi ${wv('2026-11-28')} randevu; ` +
    `dip boya ve fön için ilk boş saatler: ${firstFree({ serviceId: 'dip-boya-fon', salonId: 'west-village', ctx })
      .map((x) => `${x.day} ${String(Math.floor(x.start / 60)).padStart(2, '0')}.${String(x.start % 60).padStart(2, '0')}`)
      .join(', ')}`,
);
console.log(failures ? `\n${failures} sorun bulundu.` : '\nSorun bulunmadı.');
process.exit(failures ? 1 : 0);
