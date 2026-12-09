"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Orbit from "./Orbit";
import { AFFIRMATIONS, MAIN_TIMINGS, RITUAL, SAMPLE_FUNDS, TICKET } from "@/lib/ticket";

const pad = (n: number) => String(n).padStart(2, "0");
const MAIN = "/audio/main.mp3";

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

export default function Board({ children }: { children: React.ReactNode }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const stopAt = useRef<number | null>(null);
  const [status, setStatus] = useState("Recorded in my own voice. Press play, close your eyes, and breathe.");
  const [progress, setProgress] = useState(0);
  const [lit, setLit] = useState(-1);
  const [today, setToday] = useState("");
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [funds, setFunds] = useState<string[] | null>(null);
  const [draft, setDraft] = useState("");
  const amb = useAmbient();

  useEffect(() => {
    const t = new Date();
    setToday(`${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`);
    setTicks(load("vb-ticks-" + TICKET.drawDate, {}));
    setFunds(load<string[] | null>("vb-funds", null));

    const au = new Audio();
    au.preload = "none";
    audio.current = au;
    const onTime = () => {
      const t = au.currentTime;
      if (au.duration) setProgress((t / au.duration) * 100);
      if (au.src.endsWith(MAIN)) {
        let k = -1;
        for (let i = 0; i < AFFIRMATIONS.length; i++) if (t >= MAIN_TIMINGS[i] && t < MAIN_TIMINGS[i + 1]) k = i;
        setLit(k);
      }
      if (stopAt.current != null && t >= stopAt.current) {
        au.pause(); stopAt.current = null; setLit(-1);
        setStatus("Press play whenever you are ready.");
      }
    };
    const onEnd = () => { setLit(-1); setProgress(100); setStatus("Complete. Sit in the feeling for a moment."); };
    const onErr = () => setStatus("The recording could not load. Check your connection and try again.");
    au.addEventListener("timeupdate", onTime);
    au.addEventListener("ended", onEnd);
    au.addEventListener("error", onErr);
    return () => { au.pause(); au.removeEventListener("timeupdate", onTime); au.removeEventListener("ended", onEnd); au.removeEventListener("error", onErr); };
  }, []);

  const play = (src: string, label: string, from = 0, to?: number) => {
    const au = audio.current;
    if (!au) return;
    stopAt.current = to ?? null;
    const go = () => {
      try { au.currentTime = from; } catch { /* not seekable yet */ }
      au.play().then(() => setStatus(`Playing: ${label}`)).catch(() => setStatus("Tap play again to start the audio."));
    };
    if (!au.src.endsWith(src)) {
      au.src = src;
      au.addEventListener("loadedmetadata", go, { once: true });
      au.load();
    } else go();
  };

  const stopAll = () => {
    audio.current?.pause(); stopAt.current = null; setLit(-1); amb.stop();
    setStatus("Stopped. Press play whenever you are ready.");
  };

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
                <button className="btn" onClick={stopAll}>Stop</button>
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

      <section className="band">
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

      <section className="band alt">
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
