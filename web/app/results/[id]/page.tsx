"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, EmptyState, LinkButton } from "@/components/ui";
import { FeatureBar, MetricRow, Radar, ScoreDial } from "@/components/charts";
import { getScan, listScans } from "@/lib/store";
import { getProfile } from "@/lib/profile";
import type { Analysis, Scan } from "@/lib/types";
import { useT } from "@/lib/i18n";

const metricOf = (a: Analysis, key: string) => a.metrics?.find((m) => m.key === key);
const axesOf = (a: Analysis) => [
  { label: "Symmetry", value: a.symmetry, potential: metricOf(a, "symmetry")?.potential },
  { label: "Skin", value: a.skin_health, potential: metricOf(a, "clarity")?.potential },
  { label: "Jawline", value: a.jawline ?? a.overall_score, potential: metricOf(a, "jawline")?.potential },
  { label: "Grooming", value: a.grooming ?? a.overall_score, potential: metricOf(a, "grooming")?.potential },
  { label: "Harmony", value: a.proportions ?? a.overall_score, potential: metricOf(a, "harmony")?.potential },
];

// Three short panes, each fits one phone screen. No scrolling.
export default function Results({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const t = useT();
  const [scan, setScan] = useState<Scan | null | undefined>(undefined);
  const [all, setAll] = useState<Scan[]>([]);
  const [pane, setPane] = useState(0);
  const [plan, setPlan] = useState<string>();
  useEffect(() => {
    setScan(getScan(id) ?? null);
    setAll(listScans());
    setPlan(getProfile()?.planName);
  }, [id]);

  if (scan === undefined) return <div className="mx-auto mt-10 h-48 max-w-md animate-pulse rounded-md bg-surface" aria-label={t("Loading results")} />;
  if (scan === null) return <EmptyState title={t("We could not find that scan.")} action={<LinkButton href="/scan">{t("Start a new scan")}</LinkButton>} />;

  const a = scan.analysis;
  const axes = axesOf(a).map((x) => ({ ...x, label: t(x.label) }));
  const idx = all.findIndex((s) => s.id === scan.id);
  const prev = idx >= 0 ? all[idx + 1] : undefined;
  const metrics = a.metrics ?? [];
  const hasMetrics = metrics.length > 0;
  const total = hasMetrics ? 5 : 3;
  const view = hasMetrics ? pane : pane === 2 ? 4 : pane;
  const last = pane === total - 1;
  const pot = a.overall_potential;

  return (
    <div className="screen-fit mx-auto flex max-w-md flex-col px-4 pb-4">
      <div className="flex items-center justify-between py-2 text-sm text-faint">
        <span>{plan ? `${plan} · ${t("starting point")}` : t("Your results")}</span>
        <span className="figure" aria-live="polite">{t("{a} of {b}", { a: pane + 1, b: total })}</span>
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: total }, (_, k) => k).map((k) => <div key={k} className={`h-1 flex-1 rounded-full ${k <= pane ? "bg-accent" : "bg-border"}`} />)}
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-center" key={pane}>
        {view === 0 && (
          <div className="reveal flex flex-col items-center text-center">
            <h1 className="font-display text-[32px] leading-9">{t("Your starting point")}</h1>
            <div className="my-6"><ScoreDial value={a.overall_score} label={t("now")} size={176} potential={pot} /></div>
            {pot && pot > a.overall_score ? (
              <p className="text-[17px]">{t("Potential")} <span className="figure text-accent">{pot}</span> <span className="text-muted">{t("in 30 days")}</span></p>
            ) : null}
            <p className="mt-1 text-sm text-muted">{t("Perceived age")} <span className="figure">{a.perceived_age}</span></p>
            <p className="mt-3 max-w-[30ch] text-sm text-muted">
              {a.demo ? t("Demo numbers. Add an NVIDIA_API_KEY for a real analysis.") : t("An AI estimate from one photo. Light and angle change it, so treat it as a guide.")}
            </p>
          </div>
        )}
        {view === 1 && (
          <div className="reveal">
            <h1 className="font-display text-[28px] leading-8">{t("Five measures")}</h1>
            {hasMetrics && <p className="mt-1 text-[12px] text-faint">{t("Solid is now. Dashed is your potential.")}</p>}
            <div className="mt-2"><Radar axes={axes} size={240} previous={prev ? axesOf(prev.analysis).map((x) => x.value) : undefined} /></div>
            <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-3">
              {axes.slice(0, 4).map((x) => <FeatureBar key={x.label} label={x.label} value={x.value} />)}
            </div>
          </div>
        )}
        {(view === 2 || view === 3) && (
          <div className="reveal">
            <h1 className="font-display text-[28px] leading-8">{view === 2 ? t("Skin and symmetry") : t("Structure and style")}</h1>
            <p className="mt-1 text-[12px] text-faint">{t("Now, then what you could reach in 30 days.")}</p>
            <ul className="mt-3 flex flex-col gap-2">
              {metrics.slice(view === 2 ? 0 : 5, view === 2 ? 5 : 10).map((m) => <MetricRow key={m.key} label={m.label} current={m.current} potential={m.potential} note={m.note ? t(m.note) : m.note} />)}
            </ul>
          </div>
        )}
        {view === 4 && (
          <div className="reveal">
            <h1 className="font-display text-[28px] leading-8">{t("What stands out")}</h1>
            <h2 className="mt-4 flex items-center gap-2 text-base font-medium"><span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />{t("Strengths")}</h2>
            <ul className="mt-2 flex flex-col gap-2">
              {a.strengths.slice(0, 2).map((f, i) => <li key={i} className="rounded-md bg-surface p-3 text-sm leading-5"><strong className="font-medium">{t(f.name)}</strong> <span className="text-muted">{t(f.note)}</span></li>)}
            </ul>
            <h2 className="mt-4 flex items-center gap-2 text-base font-medium"><span className="h-1.5 w-1.5 rounded-full bg-warning" aria-hidden="true" />{t("To work on")}</h2>
            <ul className="mt-2 flex flex-col gap-2">
              {a.weaknesses.slice(0, 2).map((f, i) => <li key={i} className="rounded-md bg-surface p-3 text-sm leading-5"><strong className="font-medium">{t(f.name)}</strong> <span className="text-muted">{t(f.note)}</span></li>)}
            </ul>
          </div>
        )}
      </div>

      <p className="pb-2 text-center text-[12px] text-faint">{t("An AI estimate, not an objective measure of you.")}</p>
      <div className="flex gap-2">
        {pane > 0 && <Button variant="secondary" onClick={() => setPane(pane - 1)}>{t("Back")}</Button>}
        <Button className="flex-1" onClick={() => (last ? router.push("/products") : setPane(pane + 1))}>{last ? t("See what you need") : t("Next")}</Button>
      </div>
    </div>
  );
}
