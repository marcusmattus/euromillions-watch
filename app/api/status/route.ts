import { NextResponse } from "next/server";
import { TICKET } from "@/lib/ticket";
import { compare, fetchLatest } from "@/lib/draw";

export const dynamic = "force-dynamic";

export async function GET() {
  const now = new Date();
  const drawTime = new Date(TICKET.drawISO);
  const drawReached = now >= drawTime;
  const latest = await fetchLatest();

  const published = latest
    ? {
        date: latest.date,
        main: latest.main,
        stars: latest.stars,
        source: latest.source,
        is_this_draw: latest.date === TICKET.drawDate,
        ...compare(TICKET.main, TICKET.stars, latest.main, latest.stars),
      }
    : null;

  return NextResponse.json(
    {
      generated_at: now.toISOString(),
      draw_time: TICKET.drawISO,
      draw_reached: drawReached,
      seconds_to_draw: Math.max(0, Math.floor((drawTime.getTime() - now.getTime()) / 1000)),
      target: { main: TICKET.main, stars: TICKET.stars },
      latest_published: published,
    },
    { headers: { "Cache-Control": "s-maxage=60, stale-while-revalidate=120" } },
  );
}
