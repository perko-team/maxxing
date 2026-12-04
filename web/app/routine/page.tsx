"use client";
import { useEffect, useState } from "react";
import { Button, EmptyState, LinkButton } from "@/components/ui";
import { clearAll, isTaskDone, latestScan, setTaskDone, todayKey } from "@/lib/store";
import type { Scan } from "@/lib/types";

export default function Routine() {
  const [scan, setScan] = useState<Scan | null | undefined>(undefined);
  const [, bump] = useState(0);
  const date = todayKey();
  useEffect(() => setScan(latestScan() ?? null), []);

  if (scan === undefined) return <div className="mt-10 h-48 animate-pulse rounded-lg bg-surface" aria-label="Loading routine" />;
  if (scan === null) {
    return <EmptyState title="No routine yet. Scan first and we will build one." action={<LinkButton href="/scan">Start a scan</LinkButton>} />;
  }
  const steps = scan.analysis.routine;
  const today = steps
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => s.frequency === "daily" || new Date().getDay() === 0);
  const doneCount = today.filter(({ i }) => isTaskDone(scan.id, date, i)).length;

  return (
    <div className="pt-6">
      <h1 className="text-xl font-semibold">Today</h1>
      <p className="mt-1 text-sm text-muted" aria-live="polite">{doneCount} of {today.length} done</p>

      <ul className="mt-4 flex flex-col gap-2">
        {today.map(({ s, i }) => {
          const done = isTaskDone(scan.id, date, i);
          return (
            <li key={i}>
              <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-md border border-border p-3">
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
                  <span className="mr-2 rounded-sm bg-surface px-2 py-0.5 text-xs">{s.category}</span>
                  {s.text}
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      <h2 className="mt-8 text-lg font-semibold">Your full plan</h2>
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
