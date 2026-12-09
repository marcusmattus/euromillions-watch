"use client";

import { useEffect, useRef, useState } from "react";
import { TICKET } from "@/lib/ticket";

type Status = {
  generated_at: string;
  draw_reached: boolean;
  seconds_to_draw: number;
  latest_published: null | {
    date: string | null; main: number[]; stars: number[]; source: string; is_this_draw: boolean;
    matched_main: number; matched_stars: number; prize_category: string;
  };
};

const pad = (n: number) => String(n).padStart(2, "0");
const POLL_MS = 30_000;

function fmt(secs: number) {
  const d = Math.floor(secs / 86400), h = Math.floor((secs % 86400) / 3600), m = Math.floor((secs % 3600) / 60), s = secs % 60;
  return `${d}d ${pad(h)}h ${pad(m)}m ${pad(s)}s`;
}

function youtubeId(url: string) {
  return (url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/) || [])[1];
}

export default function DrawWatch() {
  const [status, setStatus] = useState<Status | null>(null);
  const [error, setError] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const [shown, setShown] = useState(0); // how many result balls are revealed
  const [revealKey, setRevealKey] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [video, setVideo] = useState<{ kind: "file" | "yt"; src: string } | null>(null);
  const [videoMsg, setVideoMsg] = useState("");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // live countdown from the draw time itself
  useEffect(() => {
    const target = new Date(TICKET.drawISO).getTime();
    const tick = () => setLeft(Math.max(0, Math.floor((target - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let alive = true;
    const poll = async () => {
      try {
        const r = await fetch("/api/status", { cache: "no-store" });
        const s = (await r.json()) as Status;
        if (alive) { setStatus(s); setError(false); }
      } catch {
        if (alive) setError(true);
      }
    };
    poll();
    const id = setInterval(poll, POLL_MS);
    return () => { alive = false; clearInterval(id); };
  }, []);

  const pub = status?.latest_published;
  const tonight = !!(status?.draw_reached && pub?.is_this_draw);
  const balls = pub ? [...pub.main.map((n) => ({ n, star: false })), ...pub.stars.map((n) => ({ n, star: true }))] : [];

  const reveal = () => {
    timers.current.forEach(clearTimeout);
    setShown(0);
    timers.current = balls.map((_, i) => setTimeout(() => setShown(i + 1), 450 * i + 80));
  };

  useEffect(() => {
    if (!tonight || !pub) return;
    const key = pub.main.join(",") + "|" + pub.stars.join(",");
    if (key !== revealKey) { setRevealKey(key); reveal(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tonight, pub?.main.join(","), pub?.stars.join(",")]);

  const loadVideo = () => {
    const url = videoUrl.trim();
    setVideo(null); setVideoMsg("");
    if (!url) return;
    if (/^https:\/\/.+\.(mp4|webm|mov)(\?|$)/i.test(url)) setVideo({ kind: "file", src: url });
    else if (/youtube\.com|youtu\.be/.test(url)) {
      const id = youtubeId(url);
      if (id) setVideo({ kind: "yt", src: `https://www.youtube.com/embed/${id}` });
      else setVideoMsg("Could not read the YouTube video ID.");
    } else setVideoMsg("Use a direct https .mp4/.webm link or a YouTube link.");
  };

  const reached = left === 0;
  const stateText = tonight ? `Result in (from ${pub!.source})` : reached ? "Waiting for the result to be published" : "Waiting for the draw";

  return (
    <section className="band alt" id="watch">
      <div className="wrap">
        <h2 className="sec-h">Draw watch</h2>
        <p className="sub">Counting down to {TICKET.drawLabel}. When the result is published it appears here ball by ball: matches light up, misses dim.</p>
        <div className="watch">
          <div className="panel">
            <div className="label">Time to draw</div>
            <div className="count">{left == null ? "--" : reached ? "Draw time" : fmt(left)}</div>
            <div className="muted">
              {error ? "Could not reach the results service. Retrying every 30 seconds."
                : status ? `Results checked ${new Date(status.generated_at).toLocaleTimeString("en-GB")}` : "Checking results…"}
            </div>
            <p className="seal">
              I see {TICKET.main.slice(0, 4).join(", ")} and {TICKET.main[4]} appearing together, followed by Lucky Stars {pad(TICKET.stars[0])} and {pad(TICKET.stars[1])}.
              1111 manifestation, 222 trust, 444 protection, 555 momentum, 777 good fortune, 888 abundance, 999 completion, 000 fresh beginning.
              Grabovoi codes 9187948181 for the win, 5207418 for financial luck, 8888888 for abundance. With Archangel Gabriel carrying this intention
              and Archangel Uriel lighting the way, I stay focused, confident and open to the outcome.
            </p>
          </div>

          <div className="panel">
            <div className="label">
              Result · <span className={"state " + (tonight ? "ok" : "wait")}>{stateText}</span>
            </div>
            {tonight ? (
              <>
                <div className="row">
                  {balls.map((b, i) => {
                    const hit = b.star ? TICKET.stars.includes(b.n) : TICKET.main.includes(b.n);
                    return (
                      <span key={i} className={`${b.star ? "star" : "ball"} rb ${i < shown ? "show" : ""} ${hit ? "hit" : "miss"}`}>
                        {b.star ? pad(b.n) : b.n}
                      </span>
                    );
                  })}
                </div>
                <p className="match">
                  Matched {pub!.matched_main}/5 numbers and {pub!.matched_stars}/2 stars · {pub!.prize_category}
                </p>
                <button className="btn" onClick={reveal}>Replay reveal</button>
                <p className="muted">From a public results site. Check your ticket in the National Lottery app to confirm.</p>
              </>
            ) : (
              <p className="muted" style={{ marginTop: 12 }}>
                {pub?.date ? `Latest published draw: ${pub.date}. This draw's result shows here once it is out.` : "The result shows here once it is out."}
              </p>
            )}

            <div style={{ marginTop: 20 }} className="label">Draw broadcast</div>
            <div className="video">
              <input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="Paste a YouTube or .mp4 link" aria-label="Video link" />
              <button className="btn" onClick={loadVideo}>Load</button>
            </div>
            {videoMsg && <p className="muted">{videoMsg}</p>}
            {video && (
              <div className="vbox">
                {video.kind === "file"
                  ? <video src={video.src} controls playsInline />
                  : <iframe src={video.src} title="Draw broadcast" allow="encrypted-media; picture-in-picture" allowFullScreen />}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
