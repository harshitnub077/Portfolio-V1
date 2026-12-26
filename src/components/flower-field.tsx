"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Day } from "@/lib/github";

const W = 1440;
const H = 505;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const pretty = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};
const jitter = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s) - 0.5;
};

/** One flower per day. Columns are weeks, rows are weekdays, and the bloom grows with the day's contributions. */
export function FlowerField({ days }: { days: Day[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);

  const { plants, months } = useMemo(() => {
    const first = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
    const weeks = Math.ceil((days.length + first) / 7);
    const step = (W - 80) / weeks;
    const months: { x: number; label: string }[] = [];
    const plants = days.map((d, i) => {
      const week = Math.floor((i + first) / 7);
      const row = (i + first) % 7;
      const depth = row / 6; // 0 at the horizon, 1 at the front
      if (d.date.endsWith("-01")) months.push({ x: 40 + step * week, label: MONTHS[Number(d.date.slice(5, 7)) - 1] });
      return {
        i,
        x: 40 + step * (week + 0.5) + jitter(i + 1) * step * 0.7,
        y: 66 + 330 * Math.pow(depth, 1.2) + jitter(i + 500) * (34 + depth * 44) + Math.sin(week / 6 + row) * 9,
        r: d.count === 0 ? 0 : (5 + Math.min(Math.sqrt(d.count), 6) * 3) * (0.6 + depth * 0.55),
        tilt: jitter(i + 900) * 50,
      };
    });
    return { plants, months };
  }, [days]);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  const order = useMemo(() => [...plants].sort((a, b) => a.y - b.y), [plants]);

  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    const py = ((e.clientY - box.top) / box.height) * H;
    let best = -1;
    let dist = 34 ** 2;
    for (const p of plants) {
      const d = (p.x - px) ** 2 + (p.y - py) ** 2;
      if (d < dist) {
        dist = d;
        best = p.i;
      }
    }
    setActive(best < 0 ? null : best);
  };

  const day = active === null ? null : days[active];
  const spot = active === null ? null : plants[active];

  return (
    <div className="field-scroll" ref={scroller} tabIndex={0} role="region" aria-label="A year of GitHub contributions, drawn as flowers">
      <div className="field">
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setActive(null)}>
          <defs>
            <g id="bloom">
              {[0, 72, 144, 216, 288].map((turn) => (
                <path key={turn} className="petals" transform={`rotate(${turn})`} d="M0 1C-4-1.5-7.6-5.6-5.6-9.2-4-11.6-1.6-11-0-10.2 1.6-11 4-11.6 5.6-9.2 7.6-5.6 4-1.5 0 1Z" />
              ))}
              <circle className="heart" r="2.7" />
            </g>
          </defs>
          {order.map((p) =>
            p.r === 0 ? (
              <path key={p.i} className="blade" d={`M${p.x.toFixed(1)} ${(p.y + 9).toFixed(1)}q-1-7 -3-11m3 11q1-8 4-13`} />
            ) : (
              <g key={p.i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}>
                <path className="blade" d={`M0 0q${(p.tilt / 12).toFixed(1)} ${(p.r * 0.9).toFixed(1)} 0 ${(p.r * 1.9).toFixed(1)}`} />
                <use href="#bloom" transform={`scale(1 0.74) rotate(${(p.tilt * 1.4).toFixed(0)}) scale(${(p.r / 10).toFixed(2)})`} data-on={p.i === active} />
              </g>
            ),
          )}
          {months.map((m) => (
            <text key={m.x} x={m.x} y={H - 14}>
              {m.label}
            </text>
          ))}
        </svg>
        {day && spot && (
          <p className="field-tip" style={{ left: `${Math.min(Math.max((spot.x / W) * 100, 7), 93)}%`, top: `${(spot.y / H) * 100}%` }}>
            <strong>{day.count === 0 ? "Rest day" : `${day.count} contribution${day.count === 1 ? "" : "s"}`}</strong>
            {pretty(day.date)}
          </p>
        )}
      </div>
    </div>
  );
}
