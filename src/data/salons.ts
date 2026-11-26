import type { Text } from './holidays.ts';
import { hm } from './time.ts';

// Six fictional Pintail salons. Addresses are street corners only (no door numbers), so no real
// building is pointed at. Coordinates are those corners, used for distances.

export type Hours = [open: number, close: number] | null; // per weekday, 0 = Sunday

export type ShadeKey = '3/0' | '5/5' | '6/34' | '7/3' | '9/1' | 'ruj' | 'pudra';

export type Salon = {
  id: string;
  name: string;
  borough: string;
  corner: string;
  lat: number;
  lng: number;
  opened: number;
  shade: ShadeKey; // the salon's signature lock on its card
  hours: Hours[];
  note: Text;
};

const H = (o: number, c: number): Hours => [hm(o), hm(c)];

export const salons: Salon[] = [
  {
    id: 'west-village',
    name: 'West Village',
    borough: 'Manhattan',
    corner: 'Hudson St & Perry St',
    lat: 40.7354,
    lng: -74.006,
    opened: 2014,
    shade: 'ruj',
    hours: [H(10, 17), null, H(10, 20), H(10, 20), H(10, 20), H(10, 20), H(9, 18)],
    note: { tr: 'İlk Pintail. Renk ekibinin merkezi.', en: 'The first Pintail, and home of the colour team.' },
  },
  {
    id: 'williamsburg',
    name: 'Williamsburg',
    borough: 'Brooklyn',
    corner: 'Bedford Ave & N 6th St',
    lat: 40.7181,
    lng: -73.9576,
    opened: 2017,
    shade: '6/34',
    hours: [H(10, 18), H(11, 19), H(10, 21), H(10, 21), H(10, 21), H(10, 21), H(9, 19)],
    note: { tr: 'Haftanın her günü açık; hafta içi 21.00’e kadar.', en: 'Open every day, until 9 PM on weekdays.' },
  },
  {
    id: 'park-slope',
    name: 'Park Slope',
    borough: 'Brooklyn',
    corner: '5th Ave & Union St',
    lat: 40.6772,
    lng: -73.9813,
    opened: 2019,
    shade: '7/3',
    hours: [H(10, 17), null, H(10, 20), H(10, 20), H(10, 20), H(10, 19), H(9, 18)],
    note: { tr: 'Tırnak ve kaş için ayrı, sessiz bir oda var.', en: 'Nails and brows have their own quiet room.' },
  },
  {
    id: 'upper-west-side',
    name: 'Upper West Side',
    borough: 'Manhattan',
    corner: 'Amsterdam Ave & W 78th St',
    lat: 40.7826,
    lng: -73.98,
    opened: 2020,
    shade: '3/0',
    hours: [null, H(10, 18), H(9, 20), H(9, 20), H(9, 20), H(9, 20), H(9, 18)],
    note: { tr: 'Pazar günleri kapalı, pazartesi açık.', en: 'Closed on Sundays, open on Mondays.' },
  },
  {
    id: 'astoria',
    name: 'Astoria',
    borough: 'Queens',
    corner: '30th Ave & 33rd St',
    lat: 40.7647,
    lng: -73.9201,
    opened: 2022,
    shade: '5/5',
    hours: [H(10, 17), null, H(10, 20), H(10, 20), H(10, 20), H(10, 20), H(10, 20)],
    note: { tr: 'Gelin ve özel gün hazırlığı en çok burada yapılıyor.', en: 'Where most bridal and occasion prep happens.' },
  },
  {
    id: 'long-island-city',
    name: 'Long Island City',
    borough: 'Queens',
    corner: 'Vernon Blvd & 48th Ave',
    lat: 40.7448,
    lng: -73.9541,
    opened: 2024,
    shade: '9/1',
    hours: [null, H(8, 19), H(8, 19), H(8, 19), H(8, 19), H(8, 19), H(9, 17)],
    note: { tr: 'İşe gitmeden önce: hafta içi sabah 8’de açılıyor.', en: 'Before work: opens at 8 AM on weekdays.' },
  },
];

export const salonById = Object.fromEntries(salons.map((s) => [s.id, s])) as Record<string, Salon>;

// The demo uses a fixed location instead of asking for the visitor's: Washington Square Park.
export const demoLocation = { lat: 40.7308, lng: -73.9973 };

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
