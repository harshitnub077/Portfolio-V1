"use client";

import { useEffect, useMemo, useRef, useState } from "react";

// Every "idea" here is pure noise with zero edge. Picking the best of many still looks brilliant
// in-sample, which is exactly why the last two years stay sealed until the end.
const TRAIN = 260; // five years of weeks
const SEALED = 104; // two years of weeks
const TRIES = [1, 10, 50, 200, 1000];
const DRAWN = 46;

function noise(seed: number) {
  let a = seed >>> 0;
  const uniform = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform());
}

function sharpe(returns: Float64Array, from: number, to: number) {
  const n = to - from;
  let sum = 0;
  for (let i = from; i < to; i++) sum += returns[i];
  const mean = sum / n;
  let sq = 0;
  for (let i = from; i < to; i++) sq += (returns[i] - mean) ** 2;
  return (mean / Math.sqrt(sq / (n - 1))) * Math.sqrt(52);
}

function run(tries: number, seed: number) {
  const next = noise(seed * 7919 + tries);
  let best: Float64Array | null = null;
  let score = -Infinity;
  const others: Float64Array[] = [];
  for (let k = 0; k < tries; k++) {
    const r = new Float64Array(TRAIN + SEALED);
    for (let i = 0; i < r.length; i++) r[i] = next();
    const s = sharpe(r, 0, TRAIN);
    if (others.length < DRAWN) others.push(r);
    if (s > score) {
      score = s;
      best = r;
    }
  }
  return { best: best!, others, before: score, after: sharpe(best!, TRAIN, TRAIN + SEALED) };
}

const signed = (n: number) => (n < 0 ? "−" : "") + Math.abs(n).toFixed(2);

export function OverfitLab() {
  const [level, setLevel] = useState(3);
  const [seed, setSeed] = useState(4);
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<{ before: number; after: number }[]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const result = useMemo(() => run(TRIES[level], seed), [level, seed]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const draw = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = w * dpr;
      el.height = h * dpr;
      const c = el.getContext("2d")!;
      c.scale(dpr, dpr);
      const css = getComputedStyle(el);
      const span = 58;
      const x = (i: number) => (i / (TRAIN + SEALED)) * w;
      const y = (v: number) => h / 2 - (v / span) * (h / 2);
      const line = (r: Float64Array, from: number, to: number) => {
        let v = 0;
        c.beginPath();
        for (let i = 0; i < to; i++) {
          if (i === from) c.moveTo(x(i), y(v));
          v += r[i];
          if (i >= from) c.lineTo(x(i + 1), y(v));
        }
        c.stroke();
      };
      c.strokeStyle = css.getPropertyValue("--lab-rule");
      c.beginPath();
      c.moveTo(0, h / 2);
      c.lineTo(w, h / 2);
      c.stroke();
      c.lineJoin = "round";
      c.strokeStyle = css.getPropertyValue("--lab-faint");
      c.lineWidth = 1;
      for (const r of result.others) if (r !== result.best) line(r, 0, TRAIN);
      c.strokeStyle = css.getPropertyValue("--lab-best");
      c.lineWidth = 3;
      line(result.best, 0, open ? TRAIN + SEALED : TRAIN);
    };
    draw();
    const size = new ResizeObserver(draw);
    size.observe(el);
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      size.disconnect();
      theme.disconnect();
    };
  }, [result, open]);

  const reveal = () => {
    setOpen(true);
    setLog((l) => [...l, { before: result.before, after: result.after }]);
  };
  const again = () => {
    setSeed((s) => s + 1);
    setOpen(false);
  };
  const mean = (key: "before" | "after") => log.reduce((s, r) => s + r[key], 0) / log.length;

  return (
    <figure className="lab">
      <figcaption>
        <h3>Try it: find a winner in pure noise</h3>
        <p>Every line is a random strategy with no edge at all. The red one is the best of them over five years. Would you trade it?</p>
      </figcaption>

      <div className="lab-tries">
        <label htmlFor="tries">
          Ideas tested: <strong>{TRIES[level].toLocaleString("en-US")}</strong>
        </label>
        <input
          id="tries"
          type="range"
          min={0}
          max={TRIES.length - 1}
          step={1}
          value={level}
          aria-valuetext={`${TRIES[level]} ideas`}
          onChange={(e) => {
            setLevel(Number(e.target.value));
            setOpen(false);
            setLog([]);
          }}
        />
      </div>

      <div className="lab-chart">
        <canvas ref={canvas} role="img" aria-label="Cumulative return of random strategies, with the best one highlighted" />
        <div className="lab-seal" data-open={open} style={{ left: `${(TRAIN / (TRAIN + SEALED)) * 100}%` }}>
          {!open && <span>Two sealed years</span>}
        </div>
      </div>

      <dl className="lab-read">
        <div>
          <dt>Sharpe, five years I can see</dt>
          <dd>{signed(result.before)}</dd>
        </div>
        <div aria-live="polite">
          <dt>Sharpe, two sealed years</dt>
          <dd>{open ? signed(result.after) : "?"}</dd>
        </div>
        {open ? (
          <button type="button" className="btn btn-light" onClick={again}>
            Try another batch
          </button>
        ) : (
          <button type="button" className="btn btn-light" onClick={reveal}>
            Open the seal
          </button>
        )}
      </dl>
      <p className="lab-note">
        {log.length > 1
          ? `After ${log.length} batches the winners average ${signed(mean("before"))} before the seal and ${signed(mean("after"))} after it. `
          : ""}
        Random numbers made in your browser. No WorldQuant data or signals are shown here.
      </p>
    </figure>
  );
}
