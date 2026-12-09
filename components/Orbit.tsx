import { TICKET } from "@/lib/ticket";

const pad = (n: number) => String(n).padStart(2, "0");

/** Five gold numbers circling a sun, the two Lucky Stars in opposite corners. */
export default function Orbit() {
  const R = 138;
  const dust = Array.from({ length: 26 }, (_, i) => {
    const a = i * 2.4, r = 60 + ((i * 37) % 130);
    return { x: (r * Math.cos(a)).toFixed(1), y: (r * Math.sin(a)).toFixed(1), s: (1 + (i % 3) * 0.6).toFixed(1), d: (i % 7) * 0.4 };
  });
  const [s1, s2] = TICKET.stars;
  return (
    <div className="fig">
      <svg viewBox="-200 -200 400 400" role="img"
        aria-label={`My numbers ${TICKET.main.join(", ")} orbiting a golden sun, with Lucky Stars ${s1} and ${s2}`}>
        <defs>
          <radialGradient id="gb" cx=".32" cy=".28">
            <stop offset="0" stopColor="#fff6d0" /><stop offset=".35" stopColor="#ffe39a" /><stop offset="1" stopColor="#c4920a" />
          </radialGradient>
          <radialGradient id="gs">
            <stop offset="0" stopColor="#fff3c4" /><stop offset=".45" stopColor="#f0c24a" /><stop offset="1" stopColor="#f0c24a" stopOpacity="0" />
          </radialGradient>
        </defs>
        {dust.map((p, i) => (
          <circle key={i} className="tw" style={{ animationDelay: `${p.d}s` }} cx={p.x} cy={p.y} r={p.s} fill="currentColor" opacity=".45" />
        ))}
        <circle className="sun" r="78" fill="url(#gs)" />
        <circle r="42" fill="#f6d36b" />
        <text y="-3" textAnchor="middle" fontFamily="var(--font-display)" fontSize="12" fontWeight="700" fill="#2a1a00">I RECEIVE</text>
        <text y="14" textAnchor="middle" fontSize="11" fill="#2a1a00">{TICKET.drawLabel.split(" 20")[0]}</text>
        <circle r={R} fill="none" stroke="currentColor" strokeOpacity=".22" strokeDasharray="2 6" />
        {TICKET.main.map((n, i) => {
          const a = ((-90 + i * 72) * Math.PI) / 180;
          return (
            <g key={n} transform={`translate(${(R * Math.cos(a)).toFixed(1)} ${(R * Math.sin(a)).toFixed(1)})`}>
              <ellipse cx="2" cy="33" rx="24" ry="5" fill="#000" opacity=".12" />
              <circle r="31" fill="url(#gb)" />
              <text y="8" textAnchor="middle" fontWeight="700" fontSize="23" fill="#2a1a00">{n}</text>
            </g>
          );
        })}
        {[[s1, -172, -172, 0], [s2, 172, 172, 1]].map(([t, x, y, d]) => (
          <g key={t} transform={`translate(${x} ${y})`}>
            <path className="tw" style={{ animationDelay: `${d}s` }} d="M0,-22 L6,-7 L22,-7 L9,3 L14,19 L0,9 L-14,19 L-9,3 L-22,-7 L-6,-7Z" fill="#ffe39a" stroke="#c4920a" strokeWidth="1.2" />
            <text y="5" textAnchor="middle" fontWeight="700" fontSize="11" fill="#2a1a00">{pad(t)}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
