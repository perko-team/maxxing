"use client";
import { useEffect, useState } from "react";
import { Button, EmptyState, LinkButton } from "@/components/ui";
import { ProgressRing } from "@/components/charts";
import { clearAll, isTaskDone, latestScan, setTaskDone, todayKey } from "@/lib/store";
import { clearProfile, getProfile } from "@/lib/profile";
import type { Scan } from "@/lib/types";

export default function Routine() {
  const [scan, setScan] = useState<Scan | null | undefined>(undefined);
  const [plan, setPlan] = useState<string>();
  const [armed, setArmed] = useState(false);
  const [, bump] = useState(0);
  const date = todayKey();
  useEffect(() => {
    setScan(latestScan() ?? null);
    setPlan(getProfile()?.planName);
  }, []);

  if (scan === undefined) return <div className="mx-auto mt-10 h-48 max-w-md animate-pulse rounded-md bg-surface" aria-label="Loading routine" />;
  if (scan === null) {
    return <EmptyState title="No plan yet. Answer a few questions and we will build one." action={<LinkButton href="/start">Build my plan</LinkButton>} />;
  }
  const steps = scan.analysis.routine;
  const today = steps.map((s, i) => ({ s, i })).filter(({ s }) => s.frequency === "daily" || new Date().getDay() === 0).slice(0, 6);
  const doneCount = today.filter(({ i }) => isTaskDone(scan.id, date, i)).length;

  return (
    <div className="screen-fit mx-auto flex max-w-md flex-col px-4 pb-4 pt-2">
      <div className="flex items-center gap-4">
        <ProgressRing done={doneCount} total={today.length} />
        <div>
          <p className="text-sm text-faint">{plan ?? "Your plan"} · today</p>
          <h1 className="font-display text-[28px] leading-8">{doneCount === today.length && today.length > 0 ? "All done. Nice." : `${today.length - doneCount} to go`}</h1>
        </div>
      </div>

      <ul className="mt-4 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
        {today.map(({ s, i }) => {
          const done = isTaskDone(scan.id, date, i);
          return (
            <li key={i}>
              <label className="flex min-h-12 cursor-pointer items-start gap-3 rounded-md bg-surface p-3 transition-colors duration-150 hover:bg-raised">
                <input
                  type="checkbox"
                  className="mt-0.5 h-5 w-5 accent-[var(--color-accent)]"
                  checked={done}
                  onChange={(e) => { setTaskDone(scan.id, date, i, e.target.checked); bump((n) => n + 1); }}
                />
                <span className={`text-[15px] leading-5 ${done ? "text-faint line-through" : ""}`}>
                  <span className="mr-2 rounded-sm bg-raised px-1.5 py-0.5 text-xs capitalize text-muted">{s.category}</span>
                  {s.text}
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      <div className="flex gap-2 pt-3">
        <LinkButton href="/scan" variant="secondary">Scan again</LinkButton>
        <Button
          variant="ghost"
          className="flex-1"
          onClick={() => {
            if (!armed) return setArmed(true);
            clearAll(); clearProfile(); setScan(null);
          }}
        >
          {armed ? "Tap again to delete everything" : "Delete my data"}
        </Button>
      </div>
    </div>
  );
}
