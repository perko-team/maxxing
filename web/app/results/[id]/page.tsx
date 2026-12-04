"use client";
import { use, useEffect, useState } from "react";
import { Disclaimer, EmptyState, FeatureBar, LinkButton, ScoreDial } from "@/components/ui";
import { getScan } from "@/lib/store";
import type { Scan } from "@/lib/types";

export default function Results({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [scan, setScan] = useState<Scan | null | undefined>(undefined);
  useEffect(() => setScan(getScan(id) ?? null), [id]);

  if (scan === undefined) {
    return <div className="mt-10 h-48 animate-pulse rounded-lg bg-surface" aria-label="Loading results" />;
  }
  if (scan === null) {
    return <EmptyState title="We could not find that scan." action={<LinkButton href="/scan">Start a new scan</LinkButton>} />;
  }
  const a = scan.analysis;
  return (
    <div className="pt-6">
      {a.demo && (
        <p className="mb-4 rounded-md border border-warning p-3 text-sm text-warning" role="note">
          Demo result with sample numbers. Set an NVIDIA_API_KEY on the server for a real analysis.
        </p>
      )}
      <h1 className="text-xl font-semibold">Your results</h1>
      <div className="mt-4 flex items-center gap-6">
        <ScoreDial value={a.overall_score} label="overall" />
        <div className="text-sm">
          <p>Looks about <strong>{a.perceived_age}</strong> years old</p>
          <p className="text-muted">{new Date(scan.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      <section className="mt-8 flex flex-col gap-4" aria-label="Details">
        <FeatureBar label="Symmetry" value={a.symmetry} />
        <FeatureBar label="Skin health" value={a.skin_health} />
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">Strengths</h2>
        <ul className="mt-2 flex flex-col gap-2">
          {a.strengths.map((f, i) => (
            <li key={i} className="rounded-md bg-surface p-3 text-sm"><strong className="text-success">{f.name}</strong> {f.note}</li>
          ))}
        </ul>
      </section>
      <section className="mt-6">
        <h2 className="text-lg font-semibold">To work on</h2>
        <ul className="mt-2 flex flex-col gap-2">
          {a.weaknesses.map((f, i) => (
            <li key={i} className="rounded-md bg-surface p-3 text-sm"><strong className="text-warning">{f.name}</strong> {f.note}</li>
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
