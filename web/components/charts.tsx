"use client";
import { useCountUp, useMounted } from "./motion";
import { useT } from "@/lib/i18n";

/** Score ring with a fine ruler of ticks around it: the product's signature detail. */
export function ScoreDial({ value, label, size = 152, potential }: { value: number; label: string; size?: number; potential?: number }) {
  const shown = useCountUp(value);
  const mounted = useMounted();
  const r = size / 2 - 14;
  const c = 2 * Math.PI * r;
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${value} / 100`}>
      <svg width={size} height={size} aria-hidden="true">
        {ticks.map((i) => {
          const a = (i / 60) * 2 * Math.PI - Math.PI / 2;
          const long = i % 5 === 0;
          const r1 = size / 2 - 2;
          const r2 = r1 - (long ? 6 : 3);
          return (
            <line key={i} x1={size / 2 + Math.cos(a) * r1} y1={size / 2 + Math.sin(a) * r1} x2={size / 2 + Math.cos(a) * r2} y2={size / 2 + Math.sin(a) * r2}
              stroke="var(--color-border-input)" strokeOpacity={long ? 0.9 : 0.45} strokeWidth="1" />
          );
        })}
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-border)" strokeWidth="6" />
        {potential !== undefined && potential > value && (
          <circle
            cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-accent)" strokeOpacity="0.35" strokeWidth="6" strokeDasharray={`2 5`}
            strokeDashoffset="0" pathLength={c}
            style={{ strokeDasharray: `${c * (potential / 100)} ${c}`, opacity: mounted ? 1 : 0, transition: "opacity 900ms 600ms" }}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-accent)" strokeWidth="6" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={mounted ? c * (1 - value / 100) : c}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(.22,1,.36,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
        <span className="figure text-[48px] leading-none">{shown}</span>
        <span className="mt-1 text-[13px] text-faint">{label}</span>
      </div>
    </div>
  );
}

export function FeatureBar({ label, value }: { label: string; value: number }) {
  const mounted = useMounted(100);
  const shown = useCountUp(value, 900);
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="figure text-muted" aria-label={`${value} / 100`}>{shown}</span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-border" aria-hidden="true">
        <div className="h-full rounded-full bg-muted" style={{ width: mounted ? `${value}%` : 0, transition: "width 800ms cubic-bezier(.22,1,.36,1)" }} />
      </div>
    </div>
  );
}

export type Axis = { label: string; value: number; potential?: number };

/** Closed smooth curve through points (Catmull-Rom to cubic Bezier). */
function smooth(pts: readonly (readonly [number, number])[]) {
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    if (i === 0) d += `M${p1[0]},${p1[1]}`;
    const t = 0.18;
    d += ` C${p1[0] + (p2[0] - p0[0]) * t},${p1[1] + (p2[1] - p0[1]) * t} ${p2[0] - (p3[0] - p1[0]) * t},${p2[1] - (p3[1] - p1[1]) * t} ${p2[0]},${p2[1]}`;
  }
  return d + "Z";
}

export function Radar({ axes, previous, size = 280 }: { axes: Axis[]; previous?: number[]; size?: number }) {
  const cx = size / 2;
  const R = size / 2 - 44;
  const n = axes.length;
  const pt = (i: number, k: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + Math.cos(a) * R * k, cx + Math.sin(a) * R * k] as const;
  };
  const ring = (k: number) => axes.map((_, i) => pt(i, k).join(",")).join(" ");
  const cur = axes.map((a, i) => pt(i, a.value / 100));
  const desc = axes.map((a) => `${a.label} ${a.value}`).join(", ");
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto w-full max-w-[320px]" role="img" aria-label={desc}>
      {[0.25, 0.5, 0.75, 1].map((k) => <polygon key={k} points={ring(k)} fill="none" stroke="var(--color-border)" strokeWidth="1" />)}
      {axes.map((_, i) => {
        const [x, y] = pt(i, 1);
        return (
          <g key={i}>
            <line x1={cx} y1={cx} x2={x} y2={y} stroke="var(--color-border)" strokeWidth="1" />
            {[0.2, 0.4, 0.6, 0.8].map((k) => {
              const [tx, ty] = pt(i, k);
              const a = -Math.PI / 2 + (i * 2 * Math.PI) / n + Math.PI / 2;
              return <line key={k} x1={tx - Math.cos(a) * 3} y1={ty - Math.sin(a) * 3} x2={tx + Math.cos(a) * 3} y2={ty + Math.sin(a) * 3} stroke="var(--color-border-input)" strokeWidth="1" />;
            })}
          </g>
        );
      })}
      {previous && previous.length === n && (
        <path d={smooth(previous.map((v, i) => pt(i, v / 100)))} fill="none" stroke="var(--color-text-muted)" strokeWidth="1.5" strokeDasharray="4 4" />
      )}
      {axes.every((a) => a.potential !== undefined) && (
        <path d={smooth(axes.map((a, i) => pt(i, (a.potential as number) / 100)))} fill="none" stroke="var(--color-accent)" strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="4 4" />
      )}
      <g className="radar-poly">
        <path d={smooth(cur)} fill="var(--color-accent)" fillOpacity="0.14" stroke="var(--color-accent)" strokeWidth="2" strokeLinejoin="round" />
        {cur.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.5" fill="var(--color-accent)" />)}
      </g>
      {axes.map((a, i) => {
        const [x, y] = pt(i, 1.2);
        return <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="12" fill="var(--color-text-secondary)">{a.label}</text>;
      })}
    </svg>
  );
}

/** Overall score across scans, oldest to newest. The latest point leads. */
export function TrendLine({ points }: { points: number[] }) {
  const w = 300, h = 96;
  if (points.length < 2) return null;
  const min = Math.max(0, Math.min(...points) - 10);
  const max = Math.min(100, Math.max(...points) + 10);
  const xy = points.map((v, i) => [(i / (points.length - 1)) * (w - 24) + 12, h - 12 - ((v - min) / (max - min || 1)) * (h - 24)] as const);
  const d = xy.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  const last = xy[xy.length - 1];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={points.join(", ")}>
      {[0.25, 0.5, 0.75].map((k) => <line key={k} x1="0" x2={w} y1={h * k} y2={h * k} stroke="var(--color-border)" strokeWidth="1" />)}
      <path d={d} fill="none" stroke="var(--color-text-muted)" strokeWidth="1.5" strokeDasharray="1000" style={{ ["--len" as string]: 1000, animation: "draw 900ms cubic-bezier(.22,1,.36,1) forwards" }} />
      <circle cx={last[0]} cy={last[1]} r="4.5" fill="var(--color-accent)" />
    </svg>
  );
}

export function ProgressRing({ done, total, size = 64 }: { done: number; total: number; size?: number }) {
  const r = size / 2 - 5;
  const c = 2 * Math.PI * r;
  const frac = total ? done / total : 0;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${done}/${total}`}>
      <svg width={size} height={size} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-border)" strokeWidth="5" />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-accent)" strokeWidth="5" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - frac)} transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 400ms cubic-bezier(.22,1,.36,1)" }}
        />
      </svg>
      <div className="figure absolute inset-0 flex items-center justify-center text-sm" aria-hidden="true">{done}/{total}</div>
    </div>
  );
}

/** One metric: now vs potential. Solid bar is now, lighter segment is the reachable gain. */
export function MetricRow({ label, current, potential, note }: { label: string; current: number; potential: number; note?: string }) {
  const t = useT();
  const mounted = useMounted(100);
  const now = useCountUp(current, 900);
  return (
    <li className="rounded-md bg-surface px-3 py-2.5" aria-label={`${t(label)}: ${t("now")} ${current}, ${t("potential")} ${potential}`}>
      <div className="flex items-baseline justify-between text-sm">
        <span>{t(label)}</span>
        <span className="figure"><span>{now}</span> <span className="text-faint">{t("to")}</span> <span className="text-accent">{potential}</span></span>
      </div>
      <div className="relative mt-2 h-1 rounded-full bg-border" aria-hidden="true">
        <div className="absolute inset-y-0 start-0 rounded-full bg-accent/35" style={{ width: mounted ? `${potential}%` : 0, transition: "width 900ms 150ms cubic-bezier(.22,1,.36,1)" }} />
        <div className="absolute inset-y-0 start-0 rounded-full bg-accent" style={{ width: mounted ? `${current}%` : 0, transition: "width 800ms cubic-bezier(.22,1,.36,1)" }} />
      </div>
      {note && <p className="mt-1.5 line-clamp-1 text-[12px] text-faint">{note}</p>}
    </li>
  );
}
