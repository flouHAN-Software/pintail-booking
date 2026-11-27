# Pintail · salon booking app

[![Checks](https://github.com/flouHAN-Software/pintail-booking/actions/workflows/checks.yml/badge.svg)](https://github.com/flouHAN-Software/pintail-booking/actions/workflows/checks.yml)

A concept mobile app by [flouHAN Software](https://flouhan.com): booking for Pintail, a made-up hair salon chain with six locations and 43 stylists in New York. Clients book, move and cancel on their phone; the salon sees the same appointments in its own book, marks no-shows, gives stylists time off and hands a freed slot to someone on the waitlist. Both sides share one set of data.

- **Live demo:** https://flouhan.com/demo/randevu-uygulamasi/
- **Case study, with a walkthrough:** https://flouhan.com/en/work/booking-app/

[![The client app and the salon's book side by side](docs/side-by-side.webp)](https://flouhan.com/en/work/booking-app/)

## What it does

**The client's side**

- **The ticket.** The next appointment sits at the top of the home screen with a countdown and a timeline: free-cancellation deadline, start, end. On other screens it shrinks to a strip above the bottom bar.
- **Booking.** Each service lists its first free times. A time tag opens the picker with that time chosen; "Anyone" assigns the stylist with the lightest day among those free, and says who. The confirm screen gives the cancellation deadline. "Add to calendar" downloads an `.ics` file in New York time.
- **Changing and cancelling.** Free until 24 hours before, half the service price after. A cancelled slot is offered for 15 minutes to whoever has waited longest for the same kind of service with that stylist, or with anyone.
- **Salons.** A hand-drawn SVG map of New York with arch-shaped pins and a sheet that pulls up over it; each salon has its hours (holidays included) and its stylists.
- **History.** Past visits keep the stylist's note and, for colour, the formula.

**The salon's side**

- **Day book**, one column per stylist: breaks, hours outside their shift, freed slots with the time left on their offer. Tap an appointment for its details and to mark a no-show once its time has come.
- **Freed slots** can be given by hand to anyone on the waitlist whose service fits the slot and the stylist.
- **Week view**: how full each stylist's working day is, closed days and time off.
- **Waitlist** with live offers, and **hours**, where time off for a stylist closes new bookings on those days and flags the appointments already in the book.

On a desktop the two sides sit side by side, so a booking made on the left lands in the book on the right. The interface is in English and Turkish, written separately, with a light and a dark theme. A small first-visit card says what to try; the full guide and **About this project** are in the menu.

<img src="docs/choose-time.webp" alt="Choosing a time on a phone, the chosen tag turned red" width="260"> <img src="docs/ticket.webp" alt="The next-appointment ticket in the dark theme" width="260"> <img src="docs/map.webp" alt="The salons on a hand-drawn map of New York" width="260">

## How free times are worked out

[`src/data/availability.ts`](src/data/availability.ts) walks a 15-minute grid for every stylist who does the service at that salon. A start time is free when the whole service fits inside the stylist's window for the day ([`src/data/schedule.ts`](src/data/schedule.ts)), misses their break, clashes with no appointment, falls on no closure and is at least 60 minutes away. Closures come from [`src/data/holidays.ts`](src/data/holidays.ts), which works out the holidays the salons keep for any year: closed on New Year’s Day, Independence Day, Thanksgiving (the fourth Thursday in November) and Christmas Day, closing early on Christmas Eve and New Year’s Eve. Everything runs on New York time through `Intl`, whatever the visitor's own time zone.

The diary itself is seed data ([`src/data/seed.ts`](src/data/seed.ts)): every stylist's day is generated from a hash of their id and the date, so the same day always shows the same appointments. Occupancy follows the week (Saturday busier than Tuesday), long colour work keeps stretches clear, and a day less than a quarter booked is drawn again. Bookings, cancellations, waitlist places, no-shows and time off made in the demo are kept on the device (AsyncStorage) and layered over the seed.

![The salon's week view](docs/week.webp)

## Running it

```sh
npm install
npm run web             # Expo dev server, opens in the browser
npm run build           # static web build in dist/
npm run check           # Playwright checks against dist/ (build first)
npm run data-check      # checks the seed data
```

`npx expo start` also serves the app to a simulator or Expo Go; the checks in this repository run against the web build, and the native builds have not been published to a store.

- `npm run check` opens every screen at seven widths from 320 to 1440 px, in Turkish with the light theme and English with the dark, and measures overflow, text under 14 px, cut-off text and small touch targets; axe scans for WCAG 2.1 AA; then it runs the flows: booking, cancelling, moving, the salon's actions, the first visit, the guide and About. `npm run check -- --only=salon` runs one part (`screens`, `flows`, `salon`, `intro`).
- `npm run data-check` looks for what a real salon would notice: double bookings, appointments in a break or on a closed day, free times that clash, unrealistic occupancy, a working day less than a quarter booked.
- `npm run shots` and `npm run video -- en|tr`, `npm run video-phone -- en|tr` record the screenshots and walkthroughs from the build (`output/`); the videos need `ffmpeg` on the path, or `FFMPEG` set. They are all taken at the same moment, Thanksgiving 2026 at 3:15 PM in New York (`scripts/clock.mjs`), so the dates, the holiday and the freed slot always match the captions.
- `PINTAIL_BASE=/some/path npm run build` builds it to be served under a sub-path, as the live demo is.

Built with TypeScript, React Native 0.88, React 19, Expo SDK 58 and Expo Router, react-native-svg and AsyncStorage; typefaces Gloock and Schibsted Grotesk.

![A freed slot opened from the book, ready to give to someone on the waitlist](docs/freed-slot.webp)

## Licence

Copyright (c) 2026 flouHAN Software. All rights reserved. The code is published to be read and reviewed; see [LICENSE](LICENSE).
