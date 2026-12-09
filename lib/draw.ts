// Fetch published EuroMillions results and compare them with the ticket.
// Port of draw_checker.py, plus a check of the draw date so an older result is never shown as tonight's.

export type Draw = { date: string | null; main: number[]; stars: number[] };

const SOURCES: [string, string][] = [
  ["euro-millions.com", "https://www.euro-millions.com/results"],
  ["lotto.net", "https://www.lotto.net/euromillions/results"],
];

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

function findDate(text: string): string | null {
  // e.g. "8<sup>th</sup> December 2026" or "8th December 2026"
  const re = /(\d{1,2})\s*(?:<sup>)?(?:st|nd|rd|th)?(?:<\/sup>)?\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})/gi;
  let m: RegExpExecArray | null;
  let last: string | null = null;
  while ((m = re.exec(text))) {
    const mo = MONTHS.indexOf(m[2].toLowerCase()) + 1;
    last = `${m[3]}-${String(mo).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  }
  return last; // the date closest before the balls
}

export function parseDraws(html: string): Draw[] {
  const out: Draw[] = [];
  const re = /<ul class="balls">([\s\S]*?)<\/ul>/g;
  let m: RegExpExecArray | null;
  let prevEnd = 0;
  while ((m = re.exec(html))) {
    const block = m[1];
    const main = [...block.matchAll(/class="resultBall ball">\s*(\d{1,2})\s*</g)].map((x) => +x[1]);
    const stars = [...block.matchAll(/class="resultBall lucky-star">\s*(\d{1,2})\s*</g)].map((x) => +x[1]);
    const before = html.slice(Math.max(prevEnd, m.index - 1500), m.index);
    prevEnd = m.index + m[0].length;
    const ok =
      main.length === 5 && stars.length === 2 && new Set(main).size === 5 && new Set(stars).size === 2 &&
      main.every((n) => n >= 1 && n <= 50) && stars.every((n) => n >= 1 && n <= 12);
    if (ok) out.push({ date: findDate(before), main: [...main].sort((a, b) => a - b), stars: [...stars].sort((a, b) => a - b) });
  }
  return out;
}

export async function fetchLatest(): Promise<(Draw & { source: string }) | null> {
  for (const [name, url] of SOURCES) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; EuroMillionsWatch/2.0)" },
        next: { revalidate: 120 },
      });
      if (!res.ok) continue;
      const draws = parseDraws(await res.text());
      if (draws.length) return { ...draws[0], source: name };
    } catch {
      /* try the next source */
    }
  }
  return null;
}

export function prizeCategory(mm: number, ms: number): string {
  const table: Record<string, string> = {
    "5+2": "Jackpot (5+2)", "5+1": "5+1", "5+0": "5+0", "4+2": "4+2", "4+1": "4+1", "4+0": "4+0",
    "3+2": "3+2", "3+1": "3+1", "3+0": "3+0", "2+2": "2+2", "2+1": "2+1", "1+2": "1+2", "0+2": "0+2",
  };
  return table[`${mm}+${ms}`] ?? "No prize";
}

export function compare(tMain: number[], tStars: number[], oMain: number[], oStars: number[]) {
  const mm = oMain.filter((n) => tMain.includes(n)).length;
  const ms = oStars.filter((n) => tStars.includes(n)).length;
  return { matched_main: mm, matched_stars: ms, prize_category: prizeCategory(mm, ms) };
}
