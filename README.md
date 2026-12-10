# EuroMillions Vision Board

A Next.js web app for one EuroMillions line: a live draw watch plus a vision board with affirmations recorded in my own voice and a 3-day ritual.

- **Draw watch**: counts down to the draw, checks published results every 30 seconds through `/api/status`, and reveals the balls with matches highlighted. A result only counts once its draw date matches the ticket's.
- **Vision board**: the five numbers in orbit, an affirmation wall that lights up in time with `public/audio/main.mp3`, a Plant / Feel / Release ritual with a voiceover per day, and a "what this win funds" list saved on the device.
- **The Scroll of Protection and Abundance**: 18 verses in three chapters (Protection, Abundance, The Weapon), read in my voice with each verse lit as it plays. A daily log saves each day on the device (played, spoken aloud, a note), with a streak and past days.
- **Background audio**: keeps playing with the screen locked, with lock-screen controls, a repeat switch, and "Daily practice" (scroll, then affirmations, then today's ritual voiceover).
- Installs to a phone home screen (web app manifest, full screen).

## New ticket

Edit `lib/ticket.ts` (numbers, draw time, ritual dates), replace the files in `public/audio/`, and update `MAIN_TIMINGS` and `SCROLL_TIMINGS` to the second each affirmation starts in `main.mp3`.

## Run

```bash
npm install
npm run dev
```

## Deploy

Import this repo in Vercel (framework: Next.js, no settings needed). Every push to `main` redeploys.

The older static page in `docs/` and the Python checker are kept for reference; the 5-minute GitHub Action now runs only by hand.
