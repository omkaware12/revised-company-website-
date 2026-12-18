import { useEffect, useState } from "react";
const reduced = "(prefers-reduced-motion: reduce)";
// Fixed positions keep the surrounding stars stable when playback changes.
const stars = Array.from({ length: 145 }, (_, i) => [
  30 + ((i * 157.39) % 580),
  30 + ((i * i * 13.771) % 438),
  0.45 + (i % 7) * 0.14,
]);
export default function Wave() {
  const [playing, setPlaying] = useState(() => !matchMedia(reduced).matches);
  useEffect(() => {
    const m = matchMedia(reduced),
      sync = () => setPlaying(!m.matches);
    m.addEventListener("change", sync);
    return () => m.removeEventListener("change", sync);
  }, []);
  const label = playing ? "Pause animation" : "Play animation";
  return (
    <div className={"art emblem" + (playing ? "" : " paused")}>
      <svg className="signature" viewBox="0 0 640 510" aria-hidden="true">
        <defs>
          <linearGradient id="left" x2="1" y2="1">
            <stop stopColor="#729aff" />
            <stop offset=".28" stopColor="#185ced" />
            <stop offset=".75" stopColor="#071c85" />
            <stop offset="1" stopColor="#038aff" />
          </linearGradient>
          <linearGradient id="right" x1=".1" y1="1" x2=".8" y2="0">
            <stop stopColor="#0130af" />
            <stop offset=".42" stopColor="#006cff" />
            <stop offset=".84" stopColor="#16cfff" />
            <stop offset="1" stopColor="#bffbff" />
          </linearGradient>
          <linearGradient id="edge">
            <stop stopColor="#265eff" />
            <stop offset=".45" stopColor="#ecffff" />
            <stop offset=".75" stopColor="#00ceff" />
            <stop offset="1" stopColor="#588bff" />
          </linearGradient>
          <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
          <pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r=".8" fill="white" />
          </pattern>
          <path id="front" d="M55 267 C23 366 568 321 587 251" />
        </defs>
        {stars.map(([x, y, r], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={r}
            fill="#86caff"
            opacity={0.16 + (i % 6) * 0.1}
          />
        ))}
        <g className="floating">
          <g transform="rotate(-18 320 258)" fill="none" stroke="#318bff">
            <ellipse cx="320" cy="258" rx="277" ry="53" opacity=".6" />
            <ellipse cx="320" cy="258" rx="293" ry="64" opacity=".24" />
            <ellipse cx="320" cy="258" rx="263" ry="45" opacity=".4" />
          </g>
          <g strokeLinejoin="round">
            <path
              d="M91 123H204L311 297 423 123H531L342 419H276Z"
              fill="#065eff"
              filter="url(#glow)"
              opacity=".8"
            />
            <path
              d="M91 123L111 106H219L319 270 303 309 199 136Z"
              fill="#7ec5ff"
            />
            <path d="M199 123L219 106 319 270 302 303Z" fill="#072173" />
            <path
              d="M91 123H199L312 305 276 419Z"
              fill="url(#left)"
              stroke="#719eff"
            />
            <path d="M91 123L179 143 276 419Z" fill="#59aaff" opacity=".22" />
            <path d="M199 123L185 157 307 335Z" fill="#00124f" opacity=".55" />
            <path d="M423 123L439 106H545L531 123Z" fill="#bafaff" />
            <path d="M531 123L545 106 358 401 342 419Z" fill="#0085cd" />
            <path
              d="M423 123H531L342 419H276L258 390Z"
              fill="url(#right)"
              stroke="#78eaff"
            />
            <path
              d="M423 123L443 153 276 419 258 390Z"
              fill="#8afaff"
              opacity=".26"
            />
            <path
              d="M531 123L443 153 342 419Z"
              fill="url(#dots)"
              opacity=".58"
            />
            <path d="M276 419L342 419 443 153Z" fill="#0027b8" opacity=".27" />
            <path
              d="M94 124H199M258 390L423 123H530L342 419H276"
              stroke="url(#edge)"
              strokeWidth="2"
              fill="none"
            />
          </g>
          {[
            [470, 95, 23],
            [502, 65, 17],
            [534, 37, 13],
            [561, 77, 10],
            [490, 119, 16],
            [550, 113, 12],
            [579, 49, 5],
            [517, 22, 6],
            [570, 96, 5],
          ].map(([x, y, w], i) => (
            <rect
              className="pixel"
              key={i}
              x={x}
              y={y}
              width={w}
              height={w}
              rx="1"
              fill={i % 2 ? "#37baff" : "#7dfaff"}
              style={{ animationDelay: -i * 0.51 + "s" }}
            />
          ))}
          <g transform="rotate(-18 320 258)" fill="none" strokeLinecap="round">
            <use
              href="#front"
              stroke="#009dff"
              strokeWidth="19"
              filter="url(#glow)"
            />
            <use href="#front" stroke="#006bea" strokeWidth="11" />
            <use href="#front" stroke="url(#edge)" strokeWidth="6" />
            <use
              href="#front"
              className="comet"
              stroke="white"
              strokeWidth="4"
              strokeDasharray="48 620"
            />
          </g>
        </g>
      </svg>
      <button
        className="motion"
        title={label}
        aria-label={label}
        onClick={() => setPlaying((v) => !v)}
      >
        {playing ? "Ⅱ" : "▶"}
      </button>
    </div>
  );
}
