import Image from "next/image";
import { toxgraphScores } from "@/content/site";

const LO = 0.74;
const HI = 0.89;
const at = (v: number) => `${((v - LO) / (HI - LO)) * 100}%`;

/** Dot plot: a shortened axis would mislead with bars, so each score is a point with its spread. */
export function ToxgraphChart() {
  return (
    <figure className="dots">
      <figcaption>ROC-AUC on chemical families the models never saw. Lines show the spread over three seeds.</figcaption>
      <ol>
        {toxgraphScores.map((s) => (
          <li key={s.model} data-best={s.best}>
            <span>{s.model}</span>
            <div aria-hidden="true">
              <i style={{ left: at(s.auc - s.sd), right: `calc(100% - ${at(s.auc + s.sd)})` }} />
              <b style={{ left: at(s.auc) }} />
            </div>
            <strong>{s.auc.toFixed(3)}</strong>
          </li>
        ))}
      </ol>
    </figure>
  );
}

function Screenshot({ src, alt, w, h }: { src: string; alt: string; w: number; h: number }) {
  return <Image className="shot" src={src} alt={alt} width={w} height={h} sizes="(max-width: 860px) 100vw, 700px" />;
}

/** A label, the ruler, and the verdict: the worked example from the project's README. */
function Metrolens() {
  return (
    <svg viewBox="0 0 520 300" role="img" aria-label="Print measured at 1.82 mm, plus or minus 0.21, against a required 2.00 mm: not compliant">
      <rect className="p-label" x="16" y="30" width="286" height="240" rx="6" />
      <text className="p-mrp" x="36" y="172">MRP ₹45</text>
      <path className="p-thin" d="M36 66h150M36 88h210M36 216h190M36 238h120" />
      <path className="p-mark" d="M312 138h28M312 172h28M326 138v34" />
      <path className="p-dash" d="M312 124h28" />
      <text className="p-small" x="352" y="106">needs 2.00 mm</text>
      <text className="p-big" x="350" y="164">1.82</text>
      <text className="p-small" x="352" y="192">mm, ± 0.21</text>
      <text className="p-verdict" x="352" y="236">Too small</text>
    </svg>
  );
}

function Recto() {
  const layers = ["Hard rejections", "Real career depth", "Rare skills", "TF-IDF boost", "Deterministic sort"];
  return (
    <svg viewBox="0 0 560 320" role="img" aria-label={`100,000 candidates pass through five layers: ${layers.join(", ")}`}>
      <text className="p-big" x="280" y="42" textAnchor="middle">100,000 candidates</text>
      {layers.map((l, i) => {
        const a = 240 - i * 32;
        const b = 240 - (i + 1) * 32 + 6;
        const y = 62 + i * 48;
        return (
          <g key={l}>
            <path className={i === 4 ? "p-last" : "p-layer"} style={{ opacity: i === 4 ? 1 : 0.76 + i * 0.08 }} d={`M${280 - a} ${y}H${280 + a}L${280 + b} ${y + 42}H${280 - b}Z`} />
            <text className="p-on" x="280" y={y + 27} textAnchor="middle">{l}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** Ebbinghaus retention, R = e^(-t/S), with stability growing at each review. */
function NotForgotten() {
  const x = (t: number) => 40 + t * 15.4;
  const y = (r: number) => 270 - r * 210;
  const curve = (from: number, to: number, s: number) => {
    let d = "";
    for (let t = from; t <= to + 0.001; t += 0.25) d += `${d ? "L" : "M"}${x(t).toFixed(1)} ${y(Math.exp(-(t - from) / s)).toFixed(1)}`;
    return d;
  };
  const reviews = [
    [0, 3, 5],
    [3, 9, 11],
    [9, 20, 23],
    [20, 31, 48],
  ];
  return (
    <svg viewBox="0 0 560 320" role="img" aria-label="Memory fades after each review, but more slowly every time">
      <path className="p-thin" d="M40 270H520M40 270V46" />
      <path className="p-ghost" d={curve(0, 31, 5)} />
      {reviews.map(([a, b, s], i) => (
        <g key={a}>
          {i > 0 && <path className="p-dash" d={`M${x(a)} ${y(1)}V${y(Math.exp(-(a - reviews[i - 1][0]) / reviews[i - 1][2]))}`} />}
          <path className="p-curve" d={curve(a, b, s)} />
          {i > 0 && <circle className="p-dot" cx={x(a)} cy={y(1)} r="6" />}
        </g>
      ))}
      <text className="p-small" x="236" y="236">never reviewed</text>
      <text className="p-small" x={x(9)} y="38">each review slows the fade</text>
      <text className="p-small" x="520" y="296" textAnchor="end">days</text>
    </svg>
  );
}

export function ProjectPicture({ slug }: { slug: string }) {
  switch (slug) {
    case "toxgraph":
      return <ToxgraphChart />;
    case "cognify":
      return <Screenshot src="/work/cognify.webp" alt="Cognify dashboard showing a learning goal and videos scored against it" w={984} h={539} />;
    case "metrolens":
      return <Metrolens />;
    case "recto":
      return <Recto />;
    case "notforgotten":
      return <NotForgotten />;
    case "bidforge":
      return <Screenshot src="/work/bidforge.webp" alt="BidForge interface" w={940} h={600} />;
    default:
      return null;
  }
}
