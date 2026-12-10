"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Orbit from "./Orbit";
import { AFFIRMATIONS, MAIN_TIMINGS, RITUAL, SAMPLE_FUNDS, SCROLL, SCROLL_SOURCES, SCROLL_TIMINGS, TICKET } from "@/lib/ticket";

const pad = (n: number) => String(n).padStart(2, "0");
const MAIN = "/audio/main.mp3";
const SCROLL_AUDIO = "/audio/scroll.mp3";
const VERSES = SCROLL.flatMap((c) => c.verses);

function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
}

/** Soft low drone with a slow swell, built with Web Audio. */
function useAmbient() {
  const ctx = useRef<AudioContext | null>(null);
  const nodes = useRef<{ gain: GainNode; oscs: OscillatorNode[] } | null>(null);
  const [on, setOn] = useState(false);
  const off = useRef(false);

  const start = useCallback((auto: boolean) => {
    if (nodes.current || (auto && off.current)) return;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ac = (ctx.current ??= new AC());
      void ac.resume();
      const gain = ac.createGain();
      gain.gain.value = 0;
      gain.connect(ac.destination);
      const oscs: OscillatorNode[] = [];
      for (const [f, lv] of [[108, 0.5], [216, 0.35], [324, 0.25]]) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = "sine"; o.frequency.value = f; g.gain.value = lv;
        o.connect(g).connect(gain); o.start(); oscs.push(o);
      }
      const lfo = ac.createOscillator(), lg = ac.createGain();
      lfo.frequency.value = 0.08; lg.gain.value = 0.012;
      lfo.connect(lg).connect(gain.gain); lfo.start(); oscs.push(lfo);
      gain.gain.linearRampToValueAtTime(0.035, ac.currentTime + 3);
      nodes.current = { gain, oscs };
      setOn(true);
    } catch { /* no Web Audio */ }
  }, []);

  const stop = useCallback(() => {
    const n = nodes.current, ac = ctx.current;
    if (n && ac) {
      n.gain.gain.cancelScheduledValues(ac.currentTime);
      n.gain.gain.setValueAtTime(n.gain.gain.value, ac.currentTime);
      n.gain.gain.linearRampToValueAtTime(0, ac.currentTime + 1);
      setTimeout(() => n.oscs.forEach((o) => { try { o.stop(); } catch { /* already stopped */ } }), 1100);
    }
    nodes.current = null;
    setOn(false);
  }, []);

  const toggle = () => {
    if (nodes.current) { off.current = true; stop(); } else { off.current = false; start(false); }
  };
  return { on, start, stop, toggle };
}

type Track = { src: string; label: string };
type LogEntry = { played?: boolean; spoken?: boolean; note?: string };

function dayKey(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function Board({ children }: { children: React.ReactNode }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const stopAt = useRef<number | null>(null);
  const queue = useRef<Track[]>([]);
  const loopRef = useRef(false);
  const current = useRef<Track | null>(null);
  const [status, setStatus] = useState("Recorded in my own voice. Press play, close your eyes, and breathe.");
  const [progress, setProgress] = useState(0);
  const [lit, setLit] = useState(-1);
  const [litVerse, setLitVerse] = useState(-1);
  const [loop, setLoop] = useState(false);
  const [today, setToday] = useState("");
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [funds, setFunds] = useState<string[] | null>(null);
  const [draft, setDraft] = useState("");
  const [log, setLog] = useState<Record<string, LogEntry>>({});
  const amb = useAmbient();

  const updateLog = useCallback((date: string, patch: Partial<LogEntry>) => {
    setLog((prev) => {
      const next = { ...prev, [date]: { ...prev[date], ...patch } };
      save("vb-scroll-log", next);
      return next;
    });
  }, []);

  const start = useCallback((t: Track, from = 0, to?: number) => {
    const au = audio.current;
    if (!au) return;
    current.current = t;
    stopAt.current = to ?? null;
    au.loop = loopRef.current && to == null && queue.current.length === 0;
    if ("mediaSession" in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: t.label, artist: "In my own voice", album: "EuroMillions Vision Board",
          artwork: [{ src: "/icon-512.png", sizes: "512x512", type: "image/png" }],
        });
      } catch { /* MediaMetadata unsupported */ }
    }
    const go = () => {
      try { au.currentTime = from; } catch { /* not seekable yet */ }
      au.play().then(() => setStatus(`Playing: ${t.label}`)).catch(() => setStatus("Tap play again to start the audio."));
    };
    if (!au.src.endsWith(t.src)) {
      au.src = t.src;
      au.addEventListener("loadedmetadata", go, { once: true });
      au.load();
    } else go();
  }, []);

  useEffect(() => {
    const now = new Date();
    setToday(dayKey(now));
    setTicks(load("vb-ticks-" + TICKET.drawDate, {}));
    setFunds(load<string[] | null>("vb-funds", null));
    setLog(load<Record<string, LogEntry>>("vb-scroll-log", {}));

    const au = new Audio();
    au.preload = "none";
    au.setAttribute("playsinline", "");
    audio.current = au;
    const onTime = () => {
      const t = au.currentTime;
      if (au.duration) setProgress((t / au.duration) * 100);
      if (au.src.endsWith(MAIN)) {
        let k = -1;
        for (let i = 0; i < AFFIRMATIONS.length; i++) if (t >= MAIN_TIMINGS[i] && t < MAIN_TIMINGS[i + 1]) k = i;
        setLit(k);
      }
      if (au.src.endsWith(SCROLL_AUDIO)) {
        let k = -1;
        for (let i = 0; i < VERSES.length; i++) if (t >= SCROLL_TIMINGS[i] && t < SCROLL_TIMINGS[i + 1]) k = i;
        setLitVerse(k);
      }
      if (stopAt.current != null && t >= stopAt.current) {
        au.pause(); stopAt.current = null; setLit(-1); setLitVerse(-1);
        setStatus("Press play whenever you are ready.");
      }
    };
    const onEnd = () => {
      setLit(-1); setLitVerse(-1); setProgress(100);
      if (au.src.endsWith(SCROLL_AUDIO)) updateLog(dayKey(new Date()), { played: true });
      const next = queue.current.shift();
      if (next) { start(next); return; }
      setStatus("Complete. Sit in the feeling for a moment.");
    };
    const onErr = () => setStatus("The recording could not load. Check your connection and try again.");
    au.addEventListener("timeupdate", onTime);
    au.addEventListener("ended", onEnd);
    au.addEventListener("error", onErr);

    // lock-screen / background controls
    if ("mediaSession" in navigator) {
      const ms = navigator.mediaSession;
      const set = (a: MediaSessionAction, h: MediaSessionActionHandler | null) => { try { ms.setActionHandler(a, h); } catch { /* unsupported action */ } };
      set("play", () => { void au.play(); });
      set("pause", () => au.pause());
      set("stop", () => { au.pause(); queue.current = []; });
      set("seekbackward", () => { au.currentTime = Math.max(0, au.currentTime - 10); });
      set("seekforward", () => { au.currentTime = Math.min(au.duration || 0, au.currentTime + 10); });
      set("nexttrack", () => { const n = queue.current.shift(); if (n) start(n); });
    }
    return () => { au.pause(); au.removeEventListener("timeupdate", onTime); au.removeEventListener("ended", onEnd); au.removeEventListener("error", onErr); };
  }, [start, updateLog]);

  const play = (src: string, label: string, from = 0, to?: number) => {
    queue.current = [];
    start({ src, label }, from, to);
  };

  const playPractice = () => {
    const day = RITUAL.find((d) => d.date === today);
    const tracks: Track[] = [
      { src: SCROLL_AUDIO, label: "The Scroll of Protection and Abundance" },
      { src: MAIN, label: "Affirmations" },
      ...(day ? [{ src: day.audio, label: `Day ${day.n} \u00b7 ${day.title}` }] : []),
    ];
    amb.start(true);
    queue.current = tracks.slice(1);
    start(tracks[0]);
  };

  const toggleLoop = () => {
    const v = !loopRef.current;
    loopRef.current = v; setLoop(v);
    if (audio.current) audio.current.loop = v && stopAt.current == null && queue.current.length === 0;
  };

  const stopAll = () => {
    audio.current?.pause(); stopAt.current = null; queue.current = []; setLit(-1); setLitVerse(-1); amb.stop();
    setStatus("Stopped. Press play whenever you are ready.");
  };

  // daily scroll log
  const entry = log[today] ?? {};
  const doneOn = (d: string) => !!(log[d]?.played || log[d]?.spoken);
  let streak = 0;
  if (today) {
    const d = new Date();
    if (!doneOn(dayKey(d))) d.setDate(d.getDate() - 1); // today not done yet: count up to yesterday
    while (doneOn(dayKey(d))) { streak++; d.setDate(d.getDate() - 1); }
  }
  const history = Object.keys(log).filter((d) => d !== today && (doneOn(d) || log[d]?.note)).sort().reverse().slice(0, 30);
  const fmtDay = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

  const toggleTick = (k: string, v: boolean) => {
    const next = { ...ticks, [k]: v };
    setTicks(next); save("vb-ticks-" + TICKET.drawDate, next);
  };
  const shownFunds = funds ?? SAMPLE_FUNDS;
  const setAndSave = (f: string[]) => { setFunds(f); save("vb-funds", f); };

  const ritualNote =
    !today ? "" :
    today < RITUAL[0].date ? "The ritual starts on " + RITUAL[0].label + "." :
    today > TICKET.drawDate ? "The draw has happened. Check the result above, and carry the gratitude forward." : "";

  return (
    <>
      <section className="band">
        <div className="wrap hero">
          <div>
            <p className="kick">EuroMillions · draw {TICKET.drawLabel} · my line</p>
            <h1>These numbers are already finding their way to me</h1>
            <div className="ln" aria-label="My numbers">
              {TICKET.main.map((n) => <span key={n} className="ball">{n}</span>)}
              {TICKET.stars.map((n) => <span key={"s" + n} className="star">{pad(n)}</span>)}
            </div>
            <div className="player">
              <div className="prow">
                <button className="btn primary" onClick={() => { amb.start(true); play(MAIN, "Affirmations"); }}>▶ Play affirmations</button>
                <button className="btn" onClick={playPractice}>▶ Daily practice</button>
                <button className="btn" onClick={stopAll}>Stop</button>
                <button className="btn" aria-pressed={loop} onClick={toggleLoop}>Repeat: {loop ? "on" : "off"}</button>
                <button className="btn" aria-pressed={amb.on} onClick={amb.toggle}>Ambient tone: {amb.on ? "on" : "off"}</button>
              </div>
              <div className="prog"><div className="bar" style={{ width: `${progress}%` }} /></div>
              <div className="now" aria-live="polite">{status}</div>
            </div>
          </div>
          <Orbit />
        </div>
      </section>

      {children}

      <section className="band alt">
        <div className="wrap">
          <h2 className="sec-h">Affirmation wall</h2>
          <p className="sub">Tap any card to hear it on its own. The main voiceover reads them all in order, lighting each one as it goes.</p>
          <div className="wall">
            {AFFIRMATIONS.map((a, i) => (
              <button key={i} className={"aff" + (lit === i ? " on" : "")}
                onClick={() => play(MAIN, "Single affirmation", MAIN_TIMINGS[i] - 0.2, MAIN_TIMINGS[i + 1])}>
                {a.text}
                {a.tag && <small>{a.tag}</small>}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="band scroll-band">
        <div className="wrap scroll">
          <div>
            <p className="kick">Read in my own voice</p>
            <h2 className="sec-h">The Scroll of Protection and Abundance</h2>
            <p className="sub">Eighteen verses for every day: protection, abundance, and the word of blessing taken up as a weapon. Tap a verse to hear it on its own. It keeps playing with the screen locked.</p>
            <button className="btn primary" onClick={() => { amb.start(true); play(SCROLL_AUDIO, "The Scroll of Protection and Abundance"); }}>▶ Play the scroll</button>

            <div className="log">
              <div className="logtop">
                <p className="label">Today{today ? " \u00b7 " + fmtDay(today) : ""}</p>
                <p className="streak">{streak} day{streak === 1 ? "" : "s"} in a row</p>
              </div>
              <label className="chk">
                <input type="checkbox" checked={!!entry.played} onChange={(e) => updateLog(today, { played: e.target.checked })} />
                <span>Played the scroll in my voice <em>(ticks itself when it plays to the end)</em></span>
              </label>
              <label className="chk">
                <input type="checkbox" checked={!!entry.spoken} onChange={(e) => updateLog(today, { spoken: e.target.checked })} />
                <span>Spoke it aloud myself</span>
              </label>
              <textarea value={entry.note ?? ""} onChange={(e) => updateLog(today, { note: e.target.value })}
                placeholder="Today's blessing, gratitude or what came in…" aria-label="Note for today" rows={3} />
              <p className="note">Saved on this device as you type, one entry per day.</p>
              {history.length > 0 && (
                <details className="hist">
                  <summary>Past days ({history.length})</summary>
                  <ul>
                    {history.map((d) => (
                      <li key={d}>
                        <span className="hd">{fmtDay(d)}</span>
                        <span className="hm">{[log[d].played && "played", log[d].spoken && "spoken"].filter(Boolean).join(" \u00b7 ") || "note"}</span>
                        {log[d].note && <span className="hn">{log[d].note}</span>}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
            <div className="sources">
              <p className="label">Drawn from (King James Version)</p>
              {SCROLL_SOURCES.map((v) => (
                <p key={v.ref}><em>{v.ref}</em> {v.text}</p>
              ))}
            </div>
          </div>
          <div className="verses">
            {SCROLL.map((c, ci) => (
              <div key={c.title}>
                <h3>Chapter {ci + 1}: {c.title}</h3>
                <ol start={ci * 6 + 1}>
                  {c.verses.map((v, vi) => {
                    const i = ci * 6 + vi;
                    return (
                      <li key={i}>
                        <button className={"verse" + (litVerse === i ? " on" : "")}
                          onClick={() => SCROLL_TIMINGS.length > i + 1 && play(SCROLL_AUDIO, `Verse ${i + 1}`, SCROLL_TIMINGS[i] - 0.2, SCROLL_TIMINGS[i + 1])}>
                          {v}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band alt">
        <div className="wrap">
          <h2 className="sec-h">The 3-day ritual</h2>
          <p className="sub">Plant, feel, then let go on draw day. Each day has a morning, midday and night practice plus its own guided voiceover in my voice. Ticks are saved on this device.</p>
          {ritualNote && <p className="match">{ritualNote}</p>}
          <div className="days">
            {RITUAL.map((d, i) => (
              <article key={d.n} className={"day" + (d.date === today ? " today" : "")}>
                <div className="dtop">
                  <span className="dnum">0{d.n}</span>
                  <span className="date">{d.label}</span>
                  {d.date === today && <span className="tag">Today</span>}
                </div>
                <h3>{d.title}</h3>
                <p className="theme">{d.theme}</p>
                <ul className="steps">
                  {d.steps.map(([when, what], j) => {
                    const k = `${i}-${j}`;
                    return (
                      <li key={k}>
                        <label>
                          <input type="checkbox" checked={!!ticks[k]} onChange={(e) => toggleTick(k, e.target.checked)} />
                          <span><em>{when}</em>{what}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
                <button className="btn" onClick={() => { amb.start(true); play(d.audio, `Day ${d.n} · ${d.title}`); }}>▶ Day {d.n} voiceover</button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap fund">
          <div>
            <h2 className="sec-h">What this win funds</h2>
            <p className="sub">Specific pictures beat vague wishes. Write what the money becomes, then read the list aloud each night. The Day 2 voiceover asks you to picture these.</p>
            <p className="honest">EuroMillions draws are random, and no ritual changes the balls. What this does change is your focus, your gratitude and how you feel this week. Play only what you&apos;re happy to spend.</p>
          </div>
          <div>
            <ul className="flist">
              {shownFunds.map((f, i) => (
                <li key={i}>
                  <span>{f}</span>
                  <button className="x" aria-label="Remove" onClick={() => setAndSave(shownFunds.filter((_, j) => j !== i))}>×</button>
                </li>
              ))}
            </ul>
            <form className="add" onSubmit={(e) => { e.preventDefault(); const v = draft.trim(); if (!v) return; setAndSave([...shownFunds, v]); setDraft(""); }}>
              <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add something it funds…" aria-label="Add an item" />
              <button className="btn primary">Add</button>
            </form>
            {funds === null && <p className="note">Sample entries. Swap them for your own.</p>}
          </div>
        </div>
      </section>
    </>
  );
}
