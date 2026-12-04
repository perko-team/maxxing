"use client";
import { useCountUp, useMounted } from "./motion";

export function ScoreDial({ value, label, size = 160 }: { value: number; label: string; size?: number }) {
  const shown = useCountUp(value);
  const mounted = useMounted();
  const r = size / 2 - 10;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative inline-block" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${value} out of 100`}>
      <svg width={size} height={size} aria-hidden="true" className="glow">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-border)" strokeWidth="8" />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-accent)" strokeWidth="8" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={mounted ? c * (1 - value / 100) : c}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
        <span className="glow-text mono text-[40px] font-bold leading-none">{shown}</span>
        <span className="mono mt-1 text-xs uppercase text-muted">{label}</span>
      </div>
    </div>
  );
}

export function FeatureBar({ label, value, delay = 0 }: { label: string; value: number; delay?: number }) {
  const mounted = useMounted(100 + delay);
  const shown = useCountUp(value, 1000);
  return (
    <div>
      <div className="mono flex justify-between text-xs uppercase">
        <span>{label}</span>
        <span className="text-accent" aria-label={`${value} out of 100`}>{shown}</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden bg-border" style={{ borderRadius: 999 }} aria-hidden="true">
        <div
          className="h-full bg-accent"
          style={{ width: mounted ? `${value}%` : 0, borderRadius: 999, boxShadow: "0 0 10px var(--color-accent)", transition: "width 1.1s cubic-bezier(.2,.8,.2,1)" }}
        />
      </div>
    </div>
  );
}

export type Axis = { label: string; value: number };

export function Radar({ axes, size = 280 }: { axes: Axis[]; size?: number }) {
  const cx = size / 2;
  const cy = size / 2;
  const R = size / 2 - 40;
  const n = axes.length;
  const pt = (i: number, k: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + Math.cos(a) * R * k, cy + Math.sin(a) * R * k] as const;
  };
  const poly = (k: (i: number) => number) => axes.map((_, i) => pt(i, k(i)).join(",")).join(" ");
  const desc = axes.map((a) => `${a.label} ${a.value}`).join(", ");
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto w-full max-w-[320px]" role="img" aria-label={`Radar chart: ${desc}`}>
      {[0.25, 0.5, 0.75, 1].map((k) => (
        <polygon key={k} points={poly(() => k)} fill="none" stroke="var(--color-border)" strokeWidth="1" />
      ))}
      {axes.map((_, i) => {
        const [x, y] = pt(i, 1);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--color-border)" strokeWidth="1" />;
      })}
      <g className="radar-poly glow">
        <polygon points={poly((i) => axes[i].value / 100)} fill="rgba(34,211,238,.18)" stroke="var(--color-accent)" strokeWidth="2" strokeLinejoin="round" />
        {axes.map((a, i) => {
          const [x, y] = pt(i, a.value / 100);
          return <circle key={i} cx={x} cy={y} r="4" fill="var(--color-accent)" />;
        })}
      </g>
      {axes.map((a, i) => {
        const [x, y] = pt(i, 1.2);
        return (
          <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="mono" fontSize="10" fill="var(--color-text-muted)">
            {a.label.toUpperCase()}
          </text>
        );
      })}
    </svg>
  );
}

/** Line chart of overall score across scans (oldest to newest). */
export function TrendLine({ points }: { points: number[] }) {
  const w = 300;
  const h = 90;
  if (points.length < 2) return null;
  const min = Math.max(0, Math.min(...points) - 10);
  const max = Math.min(100, Math.max(...points) + 10);
  const xy = points.map((v, i) => [(i / (points.length - 1)) * (w - 20) + 10, h - 10 - ((v - min) / (max - min || 1)) * (h - 20)] as const);
  const d = xy.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  const len = 1000;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={`Score over time: ${points.join(", ")}`}>
      <path d={d} fill="none" stroke="var(--color-accent)" strokeWidth="2" className="glow" strokeDasharray={len} style={{ ["--len" as string]: len, animation: "draw 1.4s ease forwards" }} />
      {xy.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.5" fill="var(--color-accent)" />)}
    </svg>
  );
}

export function ProgressRing({ done, total, size = 72 }: { done: number; total: number; size?: number }) {
  const r = size / 2 - 6;
  const c = 2 * Math.PI * r;
  const frac = total ? done / total : 0;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${done} of ${total} tasks done`}>
      <svg width={size} height={size} aria-hidden="true" className={frac === 1 ? "glow" : ""}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-border)" strokeWidth="6" />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-accent)" strokeWidth="6" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - frac)} transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset .6s cubic-bezier(.2,.8,.2,1)" }}
        />
      </svg>
      <div className="mono absolute inset-0 flex items-center justify-center text-sm" aria-hidden="true">{done}/{total}</div>
    </div>
  );
}
