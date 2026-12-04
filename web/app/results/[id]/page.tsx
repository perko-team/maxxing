"use client";
import { use, useEffect, useState } from "react";
import { Disclaimer, EmptyState, LinkButton } from "@/components/ui";
import { FeatureBar, Radar, ScoreDial, TrendLine } from "@/components/charts";
import { getScan, listScans } from "@/lib/store";
import type { Scan } from "@/lib/types";

export default function Results({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [scan, setScan] = useState<Scan | null | undefined>(undefined);
  const [trend, setTrend] = useState<number[]>([]);
  useEffect(() => {
    setScan(getScan(id) ?? null);
    setTrend(listScans().map((s) => s.analysis.overall_score).reverse());
  }, [id]);

  if (scan === undefined) {
    return <div className="mt-10 h-48 animate-pulse rounded-lg bg-surface" aria-label="Loading results" />;
  }
  if (scan === null) {
    return <EmptyState title="We could not find that scan." action={<LinkButton href="/scan">Start a new scan</LinkButton>} />;
  }
  const a = scan.analysis;
  const axes = [
    { label: "Symmetry", value: a.symmetry },
    { label: "Skin", value: a.skin_health },
    { label: "Jawline", value: a.jawline ?? a.overall_score },
    { label: "Grooming", value: a.grooming ?? a.overall_score },
    { label: "Harmony", value: a.proportions ?? a.overall_score },
  ];
  const d = (ms: number) => ({ ["--d" as string]: `${ms}ms` });
  return (
    <div className="pt-6">
      {a.demo && (
        <p className="mono mb-4 rounded-md border border-warning p-3 text-xs text-warning" role="note">
          DEMO RESULT / sample numbers. Set NVIDIA_API_KEY on the server for a real analysis.
        </p>
      )}
      <p className="mono text-xs uppercase text-accent">Scan complete</p>
      <div className="reveal mt-4 flex items-center gap-6" style={d(0)}>
        <ScoreDial value={a.overall_score} label="overall" />
        <div className="text-sm">
          <p className="mono text-xs uppercase text-muted">Perceived age</p>
          <p className="glow-text mono text-[28px] font-bold">{a.perceived_age}</p>
          <p className="mono text-xs text-muted">{new Date(scan.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      <section className="reveal mt-8 rounded-lg border border-border bg-surface p-4 shadow-card" style={d(200)} aria-label="Radar">
        <Radar axes={axes} />
      </section>

      <section className="reveal mt-6 flex flex-col gap-4" style={d(350)} aria-label="Details">
        {axes.map((x, i) => <FeatureBar key={x.label} label={x.label} value={x.value} delay={i * 120} />)}
      </section>

      {trend.length > 1 && (
        <section className="reveal mt-8 rounded-lg border border-border bg-surface p-4" style={d(450)}>
          <h2 className="mono text-xs uppercase text-muted">Score over time</h2>
          <TrendLine points={trend} />
        </section>
      )}

      <section className="reveal mt-8" style={d(550)}>
        <h2 className="mono text-xs uppercase text-success">▲ Strengths</h2>
        <ul className="mt-2 flex flex-col gap-2">
          {a.strengths.map((f, i) => (
            <li key={i} className="rounded-md border border-border bg-surface p-3 text-sm"><strong className="text-success">{f.name}</strong> {f.note}</li>
          ))}
        </ul>
      </section>
      <section className="reveal mt-6" style={d(650)}>
        <h2 className="mono text-xs uppercase text-warning">◆ To work on</h2>
        <ul className="mt-2 flex flex-col gap-2">
          {a.weaknesses.map((f, i) => (
            <li key={i} className="rounded-md border border-border bg-surface p-3 text-sm"><strong className="text-warning">{f.name}</strong> {f.note}</li>
          ))}
        </ul>
      </section>

      <div className="mt-6"><Disclaimer /></div>
      <div className="mt-6 flex flex-col gap-3">
        <LinkButton href="/routine">See my routine</LinkButton>
        <LinkButton href="/scan" variant="secondary">Scan again</LinkButton>
      </div>
    </div>
  );
}
