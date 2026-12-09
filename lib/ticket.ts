// Everything about the current ticket lives here. Change this file for a new draw.

export const TICKET = {
  main: [11, 17, 23, 42, 48],
  stars: [3, 9],
  /** Draw time in London. Results are usually published within about an hour. */
  drawISO: "2026-12-11T20:15:00+00:00",
  drawDate: "2026-12-11",
  drawLabel: "Fri 11 Dec 2026, 20:15 London",
};

export type RitualDay = {
  date: string; // YYYY-MM-DD, local
  n: 1 | 2 | 3;
  title: string;
  label: string;
  theme: string;
  steps: [string, string][];
  audio: string;
};

export const RITUAL: RitualDay[] = [
  {
    date: "2026-12-09", n: 1, title: "Plant", label: "Wed 9 Dec",
    theme: "Get crystal clear. Write it, say it, see it.",
    steps: [
      ["Morning", "Write your five numbers and two stars by hand three times. Read each one aloud slowly."],
      ["Midday", "Look at this board for two minutes. Picture the results screen showing your numbers lit up."],
      ["Night", "Play the Day 1 voiceover in bed. Fall asleep holding the picture of Friday night."],
    ],
    audio: "/audio/day1.mp3",
  },
  {
    date: "2026-12-10", n: 2, title: "Feel", label: "Thu 10 Dec",
    theme: "Live as if it has already happened. Emotion is the engine.",
    steps: [
      ["Morning", "Write a short thank-you note dated Saturday 12 December, as if the win has landed."],
      ["Midday", "Read your “What this win funds” list. Pick one item and imagine it in full detail for one minute."],
      ["Night", "Play the Day 2 voiceover. Smile through it, even if it feels silly."],
    ],
    audio: "/audio/day2.mp3",
  },
  {
    date: "2026-12-11", n: 3, title: "Release", label: "Fri 11 Dec · draw day",
    theme: "Let go of the grip. Trust, then check the results tonight.",
    steps: [
      ["Morning", "Read the affirmation wall once, then say “I release this with trust.”"],
      ["Midday", "Do something generous: a small gift, a kind message, a tip. Keep energy moving."],
      ["Night", "Play the Day 3 voiceover before the draw, then watch the result come in below."],
    ],
    audio: "/audio/day3.mp3",
  },
];

/** Affirmations in the order they are spoken in /audio/main.mp3. */
export const AFFIRMATIONS: { text: string; tag?: string }[] = [
  { text: `My numbers are ${TICKET.main.slice(0, 4).join(", ")} and ${TICKET.main[4]}, with Lucky Stars ${TICKET.stars[0]} and ${TICKET.stars[1]}.`, tag: "My line" },
  { text: "These five numbers and two stars are already mine." },
  { text: "I am a magnet for abundance, and abundance moves toward me with ease." },
  { text: "Money flows to me from expected and unexpected places." },
  { text: "I am worthy of receiving life-changing wealth." },
  { text: "I feel calm, grateful and certain, as if it has already happened." },
  { text: "Everything I build is supported. The universe backs my vision." },
  { text: "I receive with gratitude and I share with generosity." },
  { text: "I release the outcome and trust that what is meant for me is on its way." },
];

/** Start time (seconds) of each affirmation in main.mp3; the last value is where the last one ends. */
export const MAIN_TIMINGS: number[] = [10.5, 20.3, 23.9, 28.1, 32.4, 35.5, 40.3, 44.5, 47.7, 51.8];

export const SAMPLE_FUNDS = [
  "A home with light, space and a view",
  "Three years of runway for my own ventures",
  "An unforgettable trip with the people I love",
  "Give 10% to causes that matter to me",
];
