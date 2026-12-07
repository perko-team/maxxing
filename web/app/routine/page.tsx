"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, EmptyState, LinkButton } from "@/components/ui";
import { dayLogs, isTaskDone, latestScan, saveDay, setTaskDone, todayKey, type DayLog } from "@/lib/store";
import { getProfile } from "@/lib/profile";
import { guideFor, TIPS } from "@/lib/guides";
import type { Scan, Step } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

const DAYS = 30;
const DAY_MS = 86_400_000;

/** Local midnight of a date, so day counts do not drift with the time of day. */
const atMidnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Tasks for a given day: every daily step, plus weekly ones on Sunday. Max six. */
const tasksOn = (steps: Step[], d: Date) =>
  steps.map((s, i) => ({ s, i })).filter(({ s }) => s.frequency === "daily" || d.getDay() === 0).slice(0, 6);

const greeting = (h: number) => (h < 5 ? "Still up?" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : h < 22 ? "Good evening" : "Good night");

type Badge = { id: string; label: string; hint: string; earned: boolean };

export default function Routine() {
  const { t } = useI18n();
  const [scan, setScan] = useState<Scan | null | undefined>(undefined);
  const [plan, setPlan] = useState<string>();
  const [startIso, setStartIso] = useState<string>();
  const [logs, setLogs] = useState<Record<string, DayLog>>({});
  const [rev, setRev] = useState(0);

  useEffect(() => {
    const load = () => {
      const s = latestScan() ?? null;
      const p = getProfile();
      setScan(s);
      setPlan(p?.planName);
      setStartIso(p?.createdAt ?? s?.createdAt ?? new Date().toISOString());
      setLogs(dayLogs());
    };
    load();
    const again = () => { load(); setRev((n) => n + 1); };
    window.addEventListener("gl:plan-changed", again);
    return () => window.removeEventListener("gl:plan-changed", again);
  }, []);

  if (scan === undefined) return <div className="mx-auto mt-10 h-48 max-w-md animate-pulse rounded-md bg-surface" aria-label={t("Loading plan")} />;
  if (scan === null || !startIso) {
    return <EmptyState title={t("No plan yet. Answer a few questions and we will build one.")} action={<LinkButton href="/start">{t("Build my plan")}</LinkButton>} />;
  }
  return <Home key={rev} scan={scan} plan={plan} startIso={startIso} initialLogs={logs} />;
}

function Home({ scan, plan, startIso, initialLogs }: { scan: Scan; plan?: string; startIso: string; initialLogs: Record<string, DayLog> }) {
  const { t, lang } = useI18n();
  const [logs, setLogs] = useState(initialLogs);
  const [open, setOpen] = useState<number | null>(null);
  const [cheer, setCheer] = useState<{ allDone: boolean; badges: Badge[] } | null>(null);
  const [, bump] = useState(0);
  const [hour] = useState(() => new Date().getHours());

  const start = useMemo(() => atMidnight(new Date(startIso)), [startIso]);
  const now = atMidnight(new Date());
  const date = todayKey();
  const steps = scan.analysis.routine;
  const today = tasksOn(steps, now);
  const elapsed = Math.floor((now.getTime() - start.getTime()) / DAY_MS);
  const dayNo = Math.min(DAYS, Math.max(1, elapsed + 1));
  const finished = elapsed + 1 > DAYS;

  const doneCount = today.filter(({ i }) => isTaskDone(scan.id, date, i)).length;
  const todayDone = today.length > 0 && doneCount === today.length;
  const minutes = today.reduce((n, { s }) => n + guideFor(s).minutes, 0);

  // The meter counts tasks, not days: every checked task moves it.
  let planned = 0;
  let finishedTasks = 0;
  const fullDay: boolean[] = [];
  for (let k = 0; k < DAYS; k++) {
    const d = new Date(start.getTime() + k * DAY_MS);
    const n = tasksOn(steps, d).length;
    const key = todayKey(d);
    const done = key === date ? doneCount : Math.min(n, logs[key]?.done ?? 0);
    planned += n;
    finishedTasks += done;
    fullDay.push(n > 0 && done >= n);
  }
  const percent = planned ? Math.round((finishedTasks / planned) * 100) : 0;

  // Streak: consecutive full days ending today (if full) or yesterday. Best streak over the whole plan.
  let streak = 0;
  for (let k = Math.min(DAYS - 1, elapsed); k >= 0; k--) {
    if (fullDay[k]) streak++;
    else if (k === elapsed) continue;
    else break;
  }
  let best = 0, run = 0;
  fullDay.forEach((f) => { run = f ? run + 1 : 0; best = Math.max(best, run); });

  const badges: Badge[] = [
    { id: "first", label: t("First step"), hint: t("Check off one task"), earned: finishedTasks >= 1 },
    { id: "day", label: t("Clean sweep"), hint: t("Finish every task in a day"), earned: best >= 1 },
    { id: "s3", label: t("3 days"), hint: t("Three full days in a row"), earned: best >= 3 },
    { id: "s7", label: t("7 days"), hint: t("Seven full days in a row"), earned: best >= 7 },
    { id: "half", label: t("Halfway"), hint: t("Reach 50% of the plan"), earned: percent >= 50 },
    { id: "all", label: t("Finished"), hint: t("Reach 100% of the plan"), earned: percent >= 100 },
  ];
  const next = badges.find((b) => !b.earned);

  // Celebrate when the last task of the day is checked, or a new reward unlocks. Never on first load.
  const prev = useRef<{ done: boolean; earned: string } | null>(null);
  const earnedKey = badges.filter((b) => b.earned).map((b) => b.id).join(",");
  useEffect(() => {
    const before = prev.current;
    prev.current = { done: todayDone, earned: earnedKey };
    if (!before) return;
    const fresh = badges.filter((b) => b.earned && !before.earned.split(",").includes(b.id));
    const allDone = todayDone && !before.done;
    if (allDone || fresh.length) setCheer({ allDone, badges: fresh });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todayDone, earnedKey]);

  useEffect(() => {
    if (open === null && !cheer) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); setCheer(null); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, cheer]);

  const toggle = (i: number, value: boolean) => {
    setTaskDone(scan.id, date, i, value);
    const done = today.filter(({ i: j }) => (j === i ? value : isTaskDone(scan.id, date, j))).length;
    saveDay(date, done, today.length);
    setLogs(dayLogs());
    bump((n) => n + 1);
  };

  const left = today.length - doneCount;
  const sub = finished
    ? t("You finished the 30 days.")
    : todayDone
      ? t("All done for today. See you tomorrow.")
      : doneCount === 0
        ? t("{n} steps today, about {m} min.", { n: today.length, m: minutes })
        : t("{n} left today. Keep going.", { n: left });

  const sel = open !== null ? steps[open] : undefined;
  const guide = sel ? guideFor(sel) : undefined;
  const a = scan.analysis;

  return (
    <div className="screen-fit mx-auto flex max-w-md flex-col px-4 pb-3 pt-2">
      <header>
        <p className="text-sm text-faint">{plan ?? t("Your plan")} · {t("day {n} of {total}", { n: dayNo, total: DAYS })}</p>
        <h1 className="font-display text-[30px] leading-9">{t(greeting(hour))}</h1>
        <p className="text-[15px] text-muted" aria-live="polite">{sub}</p>
      </header>

      <section className="mt-3" aria-label={t("Plan progress")}>
        <div className="flex items-baseline justify-between">
          <p className="figure text-sm text-faint">{t("{a} of {b} tasks", { a: finishedTasks, b: planned })}</p>
          <p className="figure text-lg text-accent">{percent}%</p>
        </div>
        <div className="relative mt-1 h-3 overflow-hidden rounded-full bg-border" role="progressbar" aria-valuemin={0} aria-valuemax={planned} aria-valuenow={finishedTasks} aria-label={t("Plan progress")}>
          <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%`, transition: "width 500ms cubic-bezier(.22,1,.36,1)" }} />
          {[25, 50, 75].map((m) => <span key={m} className="absolute inset-y-0 w-[2px] bg-bg" style={{ insetInlineStart: `${m}%` }} aria-hidden="true" />)}
        </div>
      </section>

      <div className="mt-3 grid grid-cols-3 gap-2 text-center" aria-label={t("Your numbers")}>
        <div className="rounded-md bg-surface py-2"><p className="figure text-xl leading-6">{streak}</p><p className="text-[12px] text-faint">{t("day streak")}</p></div>
        <div className="rounded-md bg-surface py-2"><p className="figure text-xl leading-6">{a.overall_score}<span className="text-faint">{a.overall_potential && a.overall_potential > a.overall_score ? ` ${t("to")} ${a.overall_potential}` : ""}</span></p><p className="text-[12px] text-faint">{t("score and potential")}</p></div>
        <div className="rounded-md bg-surface py-2"><p className="figure text-xl leading-6">{minutes}</p><p className="text-[12px] text-faint">{t("min today")}</p></div>
      </div>

      <section className="mt-3" aria-label={t("Rewards")}>
        <ul className="flex justify-between">
          {badges.map((b) => (
            <li key={b.id} className="flex w-[15%] flex-col items-center gap-1 text-center" title={b.hint}>
              <span className={`flex h-7 w-7 items-center justify-center rounded-full border ${b.earned ? "border-accent bg-accent" : "border-border-input"}`}>
                {b.earned && <span className="mb-[2px] h-1.5 w-2.5 -rotate-45 border-b-2 border-l-2 border-on-accent" aria-hidden="true" />}
              </span>
              <span className={`text-[11px] leading-[13px] ${b.earned ? "text-text" : "text-faint"}`}>{b.label}<span className="sr-only">{b.earned ? t(", earned") : `, ${t("locked")}: ${b.hint}`}</span></span>
            </li>
          ))}
        </ul>
        {next && <p className="mt-1 text-center text-[12px] text-faint">{t("Next reward")}: {lang === "he" ? next.hint : next.hint.toLowerCase()}</p>}
      </section>

      <div className="mt-3 flex items-baseline justify-between">
        <h2 className="text-base font-medium">{t("Today")}</h2>
        <p className="figure text-sm text-faint">{t("{a} of {b} done", { a: doneCount, b: today.length })}</p>
      </div>

      <ul className="mt-2 flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto pb-16" aria-label={t("Today's checklist")}>
        {today.map(({ s, i }) => {
          const done = isTaskDone(scan.id, date, i);
          return (
            <li key={i} className="flex min-h-[48px] items-stretch rounded-md bg-surface">
              <button type="button" role="checkbox" aria-checked={done} aria-label={`${t("Mark done")}: ${t(s.text)}`} onClick={() => toggle(i, !done)} className="flex w-12 shrink-0 items-center justify-center">
                <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${done ? "border-accent bg-accent" : "border-border-input"}`}>
                  {done && <span className="mb-[2px] h-1.5 w-2.5 -rotate-45 border-b-2 border-l-2 border-on-accent" aria-hidden="true" />}
                </span>
              </button>
              <button type="button" onClick={() => setOpen(i)} aria-haspopup="dialog" className="flex min-w-0 flex-1 items-center justify-between gap-2 py-1.5 pe-3 text-start transition-colors duration-150 hover:text-accent">
                <span className={`text-[14px] leading-[18px] ${done ? "text-faint line-through" : ""}`}>{t(s.text)}</span>
                <span className="shrink-0 text-faint" aria-hidden="true">{lang === "he" ? "‹" : "›"}</span>
              </button>
            </li>
          );
        })}
        {today.length === 0 && <li className="text-sm text-muted">{t("Nothing planned today.")}</li>}
      </ul>

      <p className="hidden pt-2 text-center text-[12px] leading-4 text-faint [@media(min-height:760px)]:block">{t("Tip")}: {t(TIPS[(dayNo - 1) % TIPS.length])}</p>

      {sel && guide && open !== null && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/60" onClick={() => setOpen(null)}>
          <div role="dialog" aria-modal="true" aria-label={t(sel.text)} onClick={(e) => e.stopPropagation()} className="reveal max-h-[78dvh] w-full max-w-md overflow-y-auto rounded-t-md border-t border-border bg-bg px-4 pb-4 pt-5">
            <p className="text-xs text-faint"><span className="capitalize">{t(sel.category.charAt(0).toUpperCase() + sel.category.slice(1))}</span> · {t("about {n} min", { n: guide.minutes })}</p>
            <h2 className="mt-1 font-display text-[22px] leading-7">{t(sel.text)}</h2>
            <h3 className="mt-4 text-sm font-medium text-muted">{t("What to do")}</h3>
            <p className="mt-1 text-[15px] leading-6">{t(guide.how)}</p>
            <h3 className="mt-4 text-sm font-medium text-muted">{t("Why it helps")}</h3>
            <p className="mt-1 text-[15px] leading-6">{t(guide.why)}</p>
            <div className="mt-5 flex gap-2">
              <Button variant="secondary" onClick={() => setOpen(null)}>{t("Close")}</Button>
              <Button className="flex-1" onClick={() => { toggle(open, !isTaskDone(scan.id, date, open)); setOpen(null); }}>
                {isTaskDone(scan.id, date, open) ? t("Mark as not done") : t("Mark done")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {cheer && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 px-6" onClick={() => setCheer(null)}>
          <div role="dialog" aria-modal="true" aria-label={t("Reward")} onClick={(e) => e.stopPropagation()} className="reveal w-full max-w-xs rounded-md bg-surface p-6 text-center">
            <svg viewBox="0 0 80 80" className="mx-auto h-20 w-20" aria-hidden="true">
              <circle cx="40" cy="40" r="34" fill="none" stroke="var(--color-border)" strokeWidth="4" />
              <circle cx="40" cy="40" r="34" fill="none" stroke="var(--color-accent)" strokeWidth="4" strokeLinecap="round" strokeDasharray="214" style={{ ["--len" as string]: 214, animation: "draw 700ms var(--ease) forwards" }} transform="rotate(-90 40 40)" />
              <path d="M26 41 L36 51 L55 30" fill="none" stroke="var(--color-accent)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="50" style={{ ["--len" as string]: 50, animation: "draw 500ms 500ms var(--ease) both" }} />
            </svg>
            <h2 className="mt-4 font-display text-[24px] leading-7">{cheer.allDone ? (percent >= 100 ? t("Plan complete") : t("Day {n} done", { n: dayNo })) : t("New reward")}</h2>
            <p className="mt-1 text-[15px] text-muted">
              {cheer.allDone ? (streak > 1 ? t("{n} full days in a row.", { n: streak }) : t("Every task checked. Nice work.")) : t("Keep it going.")}
            </p>
            {cheer.badges.length > 0 && (
              <ul className="mt-4 flex flex-col gap-2">
                {cheer.badges.map((b) => (
                  <li key={b.id} className="rounded-md bg-raised px-3 py-2 text-[14px]"><span className="text-accent">{b.label}</span> <span className="text-muted">{b.hint}</span></li>
                ))}
              </ul>
            )}
            <Button className="mt-5 w-full" onClick={() => setCheer(null)}>{t("Continue")}</Button>
          </div>
        </div>
      )}
    </div>
  );
}
