"use client";
import { use, useEffect, useState } from "react";
import { Disclaimer, EmptyState, LinkButton } from "@/components/ui";
import { FeatureBar, Radar, ScoreDial, TrendLine } from "@/components/charts";
import { getScan, listScans } from "@/lib/store";
import type { Analysis, Scan } from "@/lib/types";

const axesOf = (a: Analysis) => [
  { label: "Symmetry", value: a.symmetry },
  { label: "Skin", value: a.skin_health },
  { label: "Jawline", value: a.jawline ?? a.overall_score },
  { label: "Grooming", value: a.grooming ?? a.overall_score },
  { label: "Harmony", value: a.proportions ?? a.overall_score },
];

export default function Results({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [scan, setScan] = useState<Scan | null | undefined>(undefined);
  const [all, setAll] = useState<Scan[]>([]);
  useEffect(() => {
    setScan(getScan(id) ?? null);
    setAll(listScans());
  }, [id]);

  if (scan === undefined) return <div className="mx-auto mt-10 h-48 max-w-md animate-pulse rounded-md bg-surface" aria-label="Loading results" />;
  if (scan === null) return <EmptyState title="We could not find that scan." action={<LinkButton href="/scan">Start a new scan</LinkButton>} />;

  const a = scan.analysis;
  const axes = axesOf(a);
  const idx = all.findIndex((s) => s.id === scan.id);
  const prev = idx >= 0 ? all[idx + 1] : undefined;
  const trend = all.map((s) => s.analysis.overall_score).reverse();
  const d = (ms: number) => ({ ["--d" as string]: `${ms}ms` });

  return (
    <div className="mx-auto max-w-md px-4 pb-16 pt-6">
      {a.demo && (
        <p className="mb-6 flex gap-2 rounded-md border border-border bg-surface p-3 text-[13px] leading-5 text-muted" role="note">
          <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-warning" aria-hidden="true" />
          Demo result with sample numbers. Add an NVIDIA_API_KEY on the server for a real analysis.
        </p>
      )}
      <h1 className="font-display text-[36px] leading-10">Your results</h1>
      <p className="mt-1 text-[13px] text-faint">{new Date(scan.createdAt).toLocaleDateString()}</p>

      <div className="reveal mt-6 flex items-center gap-6" style={d(0)}>
        <ScoreDial value={a.overall_score} label="overall" />
        <div>
          <p className="text-[13px] text-faint">Perceived age</p>
          <p className="figure text-[28px] leading-8">{a.perceived_age}</p>
        </div>
      </div>

      <section className="reveal mt-8 rounded-md border border-border bg-surface p-4" style={d(60)} aria-label="Radar">
        <Radar axes={axes} previous={prev ? axesOf(prev.analysis).map((x) => x.value) : undefined} />
        {prev && <p className="mt-2 text-center text-[13px] text-faint">Dashed line: your previous scan</p>}
      </section>

      <section className="reveal mt-8 flex flex-col gap-4" style={d(120)} aria-label="Details">
        {axes.map((x) => <FeatureBar key={x.label} label={x.label} value={x.value} />)}
      </section>

      {trend.length > 1 && (
        <section className="reveal mt-8 rounded-md border border-border bg-surface p-4" style={d(180)}>
          <h2 className="text-sm text-muted">Overall score over time</h2>
          <div className="mt-2"><TrendLine points={trend} /></div>
        </section>
      )}

      <section className="reveal mt-10" style={d(240)}>
        <h2 className="flex items-center gap-2 text-base font-medium"><span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />Strengths</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {a.strengths.map((f, i) => (
            <li key={i} className="rounded-md border border-border bg-surface p-3 text-sm"><strong className="font-medium">{f.name}</strong> <span className="text-muted">{f.note}</span></li>
          ))}
        </ul>
      </section>
      <section className="reveal mt-8" style={d(300)}>
        <h2 className="flex items-center gap-2 text-base font-medium"><span className="h-1.5 w-1.5 rounded-full bg-warning" aria-hidden="true" />To work on</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {a.weaknesses.map((f, i) => (
            <li key={i} className="rounded-md border border-border bg-surface p-3 text-sm"><strong className="font-medium">{f.name}</strong> <span className="text-muted">{f.note}</span></li>
          ))}
        </ul>
      </section>

      <div className="mt-8"><Disclaimer /></div>
      <div className="mt-8 flex flex-col gap-3">
        <LinkButton href="/routine">See my routine</LinkButton>
        <LinkButton href="/scan" variant="secondary">Scan again</LinkButton>
      </div>
    </div>
  );
}
