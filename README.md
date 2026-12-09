# EuroMillions Vision Board

A Next.js web app for one EuroMillions line: a live draw watch plus a vision board with affirmations recorded in my own voice and a 3-day ritual.

- **Draw watch**: counts down to the draw, checks published results every 30 seconds through `/api/status`, and reveals the balls with matches highlighted. A result only counts once its draw date matches the ticket's.
- **Vision board**: the five numbers in orbit, an affirmation wall that lights up in time with `public/audio/main.mp3`, a Plant / Feel / Release ritual with a voiceover per day, and a "what this win funds" list saved on the device.
- Installs to a phone home screen (web app manifest, full screen).

## New ticket

Edit `lib/ticket.ts` (numbers, draw time, ritual dates), replace the four files in `public/audio/`, and update `MAIN_TIMINGS` to the second each affirmation starts in `main.mp3`.

## Run

```bash
npm install
npm run dev
```

## Deploy

Import this repo in Vercel (framework: Next.js, no settings needed). Every push to `main` redeploys.

The older static page in `docs/` and the Python checker are kept for reference; the 5-minute GitHub Action now runs only by hand.
