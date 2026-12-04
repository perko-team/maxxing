"use client";
import { useEffect, useState } from "react";
import { Button, EmptyState, LinkButton } from "@/components/ui";
import { ProgressRing } from "@/components/charts";
import { clearAll, isTaskDone, latestScan, setTaskDone, todayKey } from "@/lib/store";
import type { Scan } from "@/lib/types";

export default function Routine() {
  const [scan, setScan] = useState<Scan | null | undefined>(undefined);
  const [, bump] = useState(0);
  const date = todayKey();
  useEffect(() => setScan(latestScan() ?? null), []);

  if (scan === undefined) return <div className="mx-auto mt-10 h-48 max-w-md animate-pulse rounded-md bg-surface" aria-label="Loading routine" />;
  if (scan === null) {
    return <EmptyState title="No routine yet. Scan first and we will build one." action={<LinkButton href="/scan">Start a scan</LinkButton>} />;
  }
  const steps = scan.analysis.routine;
  const today = steps
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => s.frequency === "daily" || new Date().getDay() === 0);
  const doneCount = today.filter(({ i }) => isTaskDone(scan.id, date, i)).length;

  return (
    <div className="mx-auto max-w-md px-4 pb-16 pt-6">
      <div className="flex items-center gap-4">
        <ProgressRing done={doneCount} total={today.length} />
        <div>
          <h1 className="font-display text-[32px] leading-9">Today</h1>
          <p className="text-sm text-muted" aria-live="polite">
            {doneCount === today.length && today.length > 0 ? "All done. Nice." : `${today.length - doneCount} to go`}
          </p>
        </div>
      </div>

      <ul className="mt-4 flex flex-col gap-2">
        {today.map(({ s, i }) => {
          const done = isTaskDone(scan.id, date, i);
          return (
            <li key={i}>
              <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-md border border-border bg-surface p-3 transition-colors duration-150 hover:bg-raised">
                <input
                  type="checkbox"
                  className="mt-1 h-5 w-5 accent-[var(--color-accent)]"
                  checked={done}
                  onChange={(e) => {
                    setTaskDone(scan.id, date, i, e.target.checked);
                    bump((n) => n + 1);
                  }}
                />
                <span className={done ? "text-muted line-through" : ""}>
                  <span className="mr-2 rounded-sm bg-raised px-1.5 py-0.5 text-xs capitalize text-muted">{s.category}</span>
                  {s.text}
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      <h2 className="mt-8 text-base font-medium">Full plan</h2>
      <ol className="mt-2 list-decimal pl-5 text-sm text-muted">
        {steps.map((s, i) => (
          <li key={i} className="mt-1">{s.text} <span className="text-xs">({s.frequency})</span></li>
        ))}
      </ol>

      <div className="mt-8 flex flex-col gap-3">
        <LinkButton href={`/results/${scan.id}`} variant="secondary">Back to results</LinkButton>
        <Button
          variant="ghost"
          onClick={() => {
            if (confirm("Delete all your scans and progress from this device?")) {
              clearAll();
              setScan(null);
            }
          }}
        >
          Delete my data
        </Button>
      </div>
    </div>
  );
}
