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
      ["Night", "Play the scroll, then the Day 3 voiceover before the draw. Then watch the result come in."],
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

/** The Scroll of Protection and Abundance, in the order it is read in /audio/scroll.mp3. */
export const SCROLL: { title: string; verses: string[] }[] = [
  {
    title: "Protection",
    verses: [
      "I dwell in the shelter of the Most High, and the shadow of His wings is my dwelling place.",
      "Before me goes light, behind me stands peace, and on either side walk the angels sent to keep me.",
      "Gabriel carries my words up to heaven, and Uriel lights the road beneath my feet.",
      "No snare laid for me will close, no plan formed against me will stand, and no word spoken against me will take root.",
      "My home is guarded, my body is kept, my mind is clear, and my name is covered.",
      "When I lie down I am not afraid, and when I rise I am not alone.",
    ],
  },
  {
    title: "Abundance",
    verses: [
      "The windows of heaven are open over my house, and what pours out is more than I can hold.",
      "The work of my hands is blessed. What I build stands, and what I plant bears fruit in its season.",
      "I receive without grasping and give without fear, for the source that fills me does not run dry.",
      "Doors that were shut are opening, and the right people, the right money and the right moment find their way to me.",
      `${["Eleven", "seventeen", "twenty-three", "forty-two", "forty-eight"].join(", ")}, with the stars three and nine: I hold them lightly, and I give thanks before I see.`,
      "My cup runs over, and goodness and mercy follow me all the days of my life.",
    ],
  },
  {
    title: "The Weapon",
    verses: [
      "I take up the word of blessing as my sword, and I speak it with my own mouth: wealth is coming to me, and it is coming now.",
      "No weapon formed against my increase shall prosper, and every tongue that rises against my provision falls silent.",
      "Lack, I cut you off. Delay, I cut you off. Scarcity, you have no hold on my house.",
      "The blessing of the Lord makes me rich, and He adds no sorrow with it.",
      "He gives me power to get wealth, and I use it: to build, to provide, and to lift the people I love.",
      "I am kept, I am provided for, I am armed with blessing, and I am at peace. And so it is.",
    ],
  },
];

/** Start time (seconds) of each of the 18 verses in scroll.mp3; the last value is where the last verse ends. */
export const SCROLL_TIMINGS: number[] = [5.7, 11.2, 17.7, 22.6, 30.0, 35.8, 43.0, 48.1, 54.2, 60.2, 66.3, 76.7, 83.9, 91.6, 97.7, 104.5, 108.2, 114.6, 121.4];

/** Real verses the scroll draws on (King James Version, public domain). */
export const SCROLL_SOURCES: { ref: string; text: string }[] = [
  { ref: "Psalm 91:11", text: "For he shall give his angels charge over thee, to keep thee in all thy ways." },
  { ref: "Psalm 23:1", text: "The Lord is my shepherd; I shall not want." },
  { ref: "Malachi 3:10", text: "…if I will not open you the windows of heaven, and pour you out a blessing…" },
  { ref: "Philippians 4:19", text: "But my God shall supply all your need according to his riches in glory by Christ Jesus." },
  { ref: "Isaiah 54:17", text: "No weapon that is formed against thee shall prosper\u2026" },
  { ref: "Proverbs 10:22", text: "The blessing of the Lord, it maketh rich, and he addeth no sorrow with it." },
  { ref: "Deuteronomy 8:18", text: "\u2026for it is he that giveth thee power to get wealth\u2026" },
  { ref: "Ephesians 6:17", text: "\u2026the sword of the Spirit, which is the word of God." },
];
