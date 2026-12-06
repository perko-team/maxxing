"use client";
import { useEffect, useMemo, useState } from "react";
import { Button, EmptyState, LinkButton } from "@/components/ui";
import { clearAll, dayLogs, isTaskDone, latestScan, saveDay, setTaskDone, todayKey, type DayLog } from "@/lib/store";
import { clearProfile, getProfile } from "@/lib/profile";
import { guideFor } from "@/lib/guides";
import type { Scan, Step } from "@/lib/types";

const DAYS = 30;
const DAY_MS = 86_400_000;

/** Local midnight of a date, so day counts do not drift with the time of day. */
const atMidnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Tasks for a given day: every daily step, plus weekly ones on Sunday. Max six. */
const tasksOn = (steps: Step[], d: Date) =>
  steps.map((s, i) => ({ s, i })).filter(({ s }) => s.frequency === "daily" || d.getDay() === 0).slice(0, 6);

type Status = "done" | "partial" | "missed" | "today" | "future";

export default function Routine() {
  const [scan, setScan] = useState<Scan | null | undefined>(undefined);
  const [plan, setPlan] = useState<string>();
  const [start, setStart] = useState<Date>(() => atMidnight(new Date()));
  const [logs, setLogs] = useState<Record<string, DayLog>>({});
  const [open, setOpen] = useState<number | null>(null);
  const [armed, setArmed] = useState(false);
  const [, bump] = useState(0);
  const now = atMidnight(new Date());
  const date = todayKey();

  useEffect(() => {
    const s = latestScan() ?? null;
    const p = getProfile();
    setScan(s);
    setPlan(p?.planName);
    setStart(atMidnight(new Date(p?.createdAt ?? s?.createdAt ?? Date.now())));
    setLogs(dayLogs());
  }, []);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const steps = useMemo(() => scan?.analysis.routine ?? [], [scan]);
  const today = tasksOn(steps, now);
  const dayNo = Math.min(DAYS, Math.max(1, Math.floor((now.getTime() - start.getTime()) / DAY_MS) + 1));
  const finished = Math.floor((now.getTime() - start.getTime()) / DAY_MS) + 1 > DAYS;

  const statuses: Status[] = useMemo(
    () =>
      Array.from({ length: DAYS }, (_, k) => {
        if (k + 1 === dayNo && !finished) return "today";
        if (k + 1 > dayNo) return "future";
        const log = logs[todayKey(new Date(start.getTime() + k * DAY_MS))];
        if (log && log.total > 0 && log.done >= log.total) return "done";
        if (log && log.done > 0) return "partial";
        return "missed";
      }),
    [logs, dayNo, finished, start],
  );

  if (scan === undefined) return <div className="mx-auto mt-10 h-48 max-w-md animate-pulse rounded-md bg-surface" aria-label="Loading plan" />;
  if (scan === null) {
    return <EmptyState title="No plan yet. Answer a few questions and we will build one." action={<LinkButton href="/start">Build my plan</LinkButton>} />;
  }

  const doneCount = today.filter(({ i }) => isTaskDone(scan.id, date, i)).length;
  const todayDone = today.length > 0 && doneCount === today.length;
  const completeDays = statuses.filter((s) => s === "done").length + (todayDone ? 1 : 0);
  // Streak: consecutive finished days ending today (if finished) or yesterday.
  let streak = todayDone ? 1 : 0;
  for (let k = dayNo - 2; k >= 0 && statuses[k] === "done"; k--) streak++;
  const percent = Math.round((completeDays / DAYS) * 100);

  const toggle = (i: number, value: boolean) => {
    setTaskDone(scan.id, date, i, value);
    const done = today.filter(({ i: j }) => (j === i ? value : isTaskDone(scan.id, date, j))).length;
    saveDay(date, done, today.length);
    setLogs(dayLogs());
    bump((n) => n + 1);
  };

  const sel = open !== null ? steps[open] : undefined;
  const guide = sel ? guideFor(sel) : undefined;

  return (
    <div className="screen-fit mx-auto flex max-w-md flex-col px-4 pb-3 pt-2">
      <section aria-label="30 day progress">
        <div className="flex items-baseline justify-between">
          <p className="text-sm text-faint">{plan ?? "Your plan"}</p>
          <p className="figure text-sm text-faint">{streak > 0 ? `${streak} day streak` : "Start your streak today"}</p>
        </div>
        <div className="mt-1 flex items-end justify-between">
          <h1 className="font-display text-[28px] leading-8">{finished ? "30 days done" : `Day ${dayNo} of ${DAYS}`}</h1>
          <p className="figure text-[22px] leading-8 text-accent">{percent}%</p>
        </div>
        <div className="mt-3 flex gap-[3px]" role="img" aria-label={`${completeDays} of ${DAYS} days completed`}>
          {statuses.map((s, k) => (
            <div
              key={k}
              className={`h-6 flex-1 rounded-[2px] ${
                s === "done" ? "bg-accent" : s === "partial" ? "bg-accent/40" : s === "today" ? "border border-accent bg-transparent" : s === "missed" ? "bg-border" : "bg-raised"
              } ${s === "today" && todayDone ? "!bg-accent" : ""}`}
            />
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[12px] text-faint"><span>Day 1</span><span>Day {DAYS}</span></div>
      </section>

      <div className="mt-3 flex items-baseline justify-between">
        <h2 className="text-base font-medium">Today</h2>
        <p className="figure text-sm text-faint" aria-live="polite">{todayDone ? "All done. Nice." : `${doneCount} of ${today.length} done`}</p>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-border" aria-hidden="true">
        <div className="h-full rounded-full bg-accent" style={{ width: `${today.length ? (doneCount / today.length) * 100 : 0}%`, transition: "width 300ms cubic-bezier(.22,1,.36,1)" }} />
      </div>

      <ul className="mt-3 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto" aria-label="Today's checklist">
        {today.map(({ s, i }) => {
          const done = isTaskDone(scan.id, date, i);
          return (
            <li key={i} className="flex min-h-[52px] items-stretch rounded-md bg-surface">
              <button
                type="button"
                role="checkbox"
                aria-checked={done}
                aria-label={`Mark done: ${s.text}`}
                onClick={() => toggle(i, !done)}
                className="flex w-12 shrink-0 items-center justify-center"
              >
                <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${done ? "border-accent bg-accent" : "border-border-input"}`}>
                  {done && <span className="mb-[2px] h-1.5 w-2.5 -rotate-45 border-b-2 border-l-2 border-on-accent" aria-hidden="true" />}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setOpen(i)}
                className="flex min-w-0 flex-1 items-center justify-between gap-2 py-2 pe-3 text-start transition-colors duration-150 hover:text-accent"
                aria-haspopup="dialog"
              >
                <span className={`text-[15px] leading-5 ${done ? "text-faint line-through" : ""}`}>
                  <span className="mb-0.5 block text-xs capitalize text-faint">{s.category}</span>
                  {s.text}
                </span>
                <span className="shrink-0 text-faint" aria-hidden="true">›</span>
              </button>
            </li>
          );
        })}
        {today.length === 0 && <li className="text-sm text-muted">Nothing planned today.</li>}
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

      {sel && guide && open !== null && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/60" onClick={() => setOpen(null)}>
          <div role="dialog" aria-modal="true" aria-label={sel.text} onClick={(e) => e.stopPropagation()} className="reveal max-h-[78dvh] w-full max-w-md overflow-y-auto rounded-t-md border-t border-border bg-bg px-4 pb-4 pt-5">
            <p className="text-xs text-faint"><span className="capitalize">{sel.category}</span> · about <span className="figure">{guide.minutes}</span> min</p>
            <h2 className="mt-1 font-display text-[22px] leading-7">{sel.text}</h2>
            <h3 className="mt-4 text-sm font-medium text-muted">What to do</h3>
            <p className="mt-1 text-[15px] leading-6">{guide.how}</p>
            <h3 className="mt-4 text-sm font-medium text-muted">Why it helps</h3>
            <p className="mt-1 text-[15px] leading-6">{guide.why}</p>
            <div className="mt-5 flex gap-2">
              <Button variant="secondary" onClick={() => setOpen(null)}>Close</Button>
              <Button
                className="flex-1"
                onClick={() => { toggle(open, !isTaskDone(scan.id, date, open)); setOpen(null); }}
              >
                {isTaskDone(scan.id, date, open) ? "Mark as not done" : "Mark done"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
