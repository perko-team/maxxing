"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, EmptyState, LinkButton } from "@/components/ui";
import { FeatureBar, Radar, ScoreDial } from "@/components/charts";
import { getScan, listScans } from "@/lib/store";
import { getProfile } from "@/lib/profile";
import type { Analysis, Scan } from "@/lib/types";

const axesOf = (a: Analysis) => [
  { label: "Symmetry", value: a.symmetry },
  { label: "Skin", value: a.skin_health },
  { label: "Jawline", value: a.jawline ?? a.overall_score },
  { label: "Grooming", value: a.grooming ?? a.overall_score },
  { label: "Harmony", value: a.proportions ?? a.overall_score },
];

// Three short panes, each fits one phone screen. No scrolling.
export default function Results({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [scan, setScan] = useState<Scan | null | undefined>(undefined);
  const [all, setAll] = useState<Scan[]>([]);
  const [pane, setPane] = useState(0);
  const [plan, setPlan] = useState<string>();
  useEffect(() => {
    setScan(getScan(id) ?? null);
    setAll(listScans());
    setPlan(getProfile()?.planName);
  }, [id]);

  if (scan === undefined) return <div className="mx-auto mt-10 h-48 max-w-md animate-pulse rounded-md bg-surface" aria-label="Loading results" />;
  if (scan === null) return <EmptyState title="We could not find that scan." action={<LinkButton href="/scan">Start a new scan</LinkButton>} />;

  const a = scan.analysis;
  const axes = axesOf(a);
  const idx = all.findIndex((s) => s.id === scan.id);
  const prev = idx >= 0 ? all[idx + 1] : undefined;
  const last = pane === 2;

  return (
    <div className="screen-fit mx-auto flex max-w-md flex-col px-4 pb-4">
      <div className="flex items-center justify-between py-2 text-sm text-faint">
        <span>{plan ? `${plan} · starting point` : "Your results"}</span>
        <span className="figure" aria-live="polite">{pane + 1} of 3</span>
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {[0, 1, 2].map((k) => <div key={k} className={`h-1 flex-1 rounded-full ${k <= pane ? "bg-accent" : "bg-border"}`} />)}
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-center" key={pane}>
        {pane === 0 && (
          <div className="reveal flex flex-col items-center text-center">
            <h1 className="font-display text-[32px] leading-9">Your starting point</h1>
            <div className="my-6"><ScoreDial value={a.overall_score} label="overall" size={176} /></div>
            <p className="text-[17px]">Perceived age <span className="figure">{a.perceived_age}</span></p>
            <p className="mt-3 max-w-[30ch] text-sm text-muted">
              {a.demo ? "Demo numbers. Add an NVIDIA_API_KEY for a real analysis." : "An AI estimate from one photo. Light and angle change it, so treat it as a guide."}
            </p>
          </div>
        )}
        {pane === 1 && (
          <div className="reveal">
            <h1 className="font-display text-[28px] leading-8">Five measures</h1>
            <div className="mt-2"><Radar axes={axes} size={240} previous={prev ? axesOf(prev.analysis).map((x) => x.value) : undefined} /></div>
            <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-3">
              {axes.slice(0, 4).map((x) => <FeatureBar key={x.label} label={x.label} value={x.value} />)}
            </div>
          </div>
        )}
        {pane === 2 && (
          <div className="reveal">
            <h1 className="font-display text-[28px] leading-8">What stands out</h1>
            <h2 className="mt-4 flex items-center gap-2 text-base font-medium"><span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />Strengths</h2>
            <ul className="mt-2 flex flex-col gap-2">
              {a.strengths.slice(0, 2).map((f, i) => <li key={i} className="rounded-md bg-surface p-3 text-sm leading-5"><strong className="font-medium">{f.name}</strong> <span className="text-muted">{f.note}</span></li>)}
            </ul>
            <h2 className="mt-4 flex items-center gap-2 text-base font-medium"><span className="h-1.5 w-1.5 rounded-full bg-warning" aria-hidden="true" />To work on</h2>
            <ul className="mt-2 flex flex-col gap-2">
              {a.weaknesses.slice(0, 2).map((f, i) => <li key={i} className="rounded-md bg-surface p-3 text-sm leading-5"><strong className="font-medium">{f.name}</strong> <span className="text-muted">{f.note}</span></li>)}
            </ul>
          </div>
        )}
      </div>

      <p className="pb-2 text-center text-[12px] text-faint">An AI estimate, not an objective measure of you.</p>
      <div className="flex gap-2">
        {pane > 0 && <Button variant="secondary" onClick={() => setPane(pane - 1)}>Back</Button>}
        <Button className="flex-1" onClick={() => (last ? router.push("/routine") : setPane(pane + 1))}>{last ? (plan ? `Open ${plan}` : "See my routine") : "Next"}</Button>
      </div>
    </div>
  );
}
