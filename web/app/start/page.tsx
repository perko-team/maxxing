"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { FACTS, QUESTIONS, minutesOf, suggestNames, type Answers, type Fact, type Question } from "@/lib/questions";
import { saveProfile } from "@/lib/profile";
import { useT } from "@/lib/i18n";

type Phase = "ask" | "build" | "name" | "ready";
type Item = { t: "q"; q: Question; n: number } | { t: "f"; fact: Fact };

/** Questions in order, with a short fact card after some of them. */
const ITEMS: Item[] = QUESTIONS.flatMap((q, n): Item[] => [
  { t: "q", q, n: n + 1 },
  ...FACTS.filter((f) => f.after === q.id).map((fact): Item => ({ t: "f", fact })),
]);

const BUILD_LINES = (a: Answers, t: (text: string, params?: Record<string, string | number>) => string) => {
  const goal = Array.isArray(a.goals) && a.goals.length ? String(a.goals[0]) : "";
  const shown = goal ? (t(goal) === goal ? goal.toLowerCase() : t(goal)) : t("your goals");
  return [
    t("Reading your answers"),
    t("Matching steps to {goal}", { goal: shown }),
    t("Fitting it into {n} minutes a day", { n: minutesOf(a) }),
    t("Adding sleep, water and sun habits"),
    t("Putting your 30 days in order"),
  ];
};

export default function Start() {
  const router = useRouter();
  const t = useT();
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [phase, setPhase] = useState<Phase>("ask");
  const [lines, setLines] = useState(0);
  const [name, setName] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const item = ITEMS[i];
  const q = item.t === "q" ? item.q : undefined;
  const picked = (answers[q?.id ?? ""] ?? (q?.multi ? [] : "")) as string | string[];
  const total = ITEMS.length + 2;
  const step = phase === "ask" ? i : phase === "build" ? ITEMS.length : ITEMS.length + 1;
  const [hold, setHold] = useState(0);
  const holdRef = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => () => { clearTimeout(timer.current); clearInterval(holdRef.current); }, []);

  function startHold() {
    clearInterval(holdRef.current);
    const t0 = Date.now();
    holdRef.current = setInterval(() => {
      const f = Math.min(1, (Date.now() - t0) / 1400);
      setHold(f);
      if (f >= 1) {
        clearInterval(holdRef.current);
        setAnswers((a) => ({ ...a, commit: "Committed" }));
        setTimeout(() => { setHold(0); next(); }, 350);
      }
    }, 30);
  }
  function stopHold() {
    clearInterval(holdRef.current);
    setHold((h) => (h >= 1 ? h : 0));
  }

  // Developer shortcut: fill every unanswered question with a sensible default and jump to the build step.
  const [dev, setDev] = useState(false);
  useEffect(() => {
    setDev(process.env.NODE_ENV !== "production" || new URLSearchParams(window.location.search).has("dev"));
  }, []);
  function skipAll() {
    clearTimeout(timer.current);
    clearInterval(holdRef.current);
    setAnswers((a) => {
      const out: Answers = { ...a };
      for (const qu of QUESTIONS) {
        const v = out[qu.id];
        if (v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0)) continue;
        if (qu.kind === "slider") out[qu.id] = "5";
        else if (qu.kind === "hold") out[qu.id] = "Committed";
        else if (qu.multi) out[qu.id] = qu.options.slice(0, 2);
        else out[qu.id] = qu.options[1] ?? qu.options[0];
      }
      return out;
    });
    setHold(0);
    setPhase("build");
  }

  function next() {
    if (i + 1 < ITEMS.length) setI(i + 1);
    else setPhase("build");
  }
  function choose(opt: string) {
    if (!q) return;
    if (q.multi) {
      const cur = (picked as string[]) ?? [];
      const max = q.id === "goals" ? 3 : 7;
      const nextVal = cur.includes(opt) ? cur.filter((x) => x !== opt) : cur.length < max ? [...cur, opt] : cur;
      setAnswers({ ...answers, [q.id]: nextVal });
    } else {
      setAnswers({ ...answers, [q.id]: opt });
      clearTimeout(timer.current);
      timer.current = setTimeout(next, 220);
    }
  }

  // "Building your plan": lines appear one by one, then the naming step
  useEffect(() => {
    if (phase !== "build") return;
    setLines(0);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = BUILD_LINES(answers, t).length;
    let k = 0;
    const tick = setInterval(() => {
      k += 1;
      setLines(k);
      if (k >= n) {
        clearInterval(tick);
        setTimeout(() => setPhase("name"), reduced ? 100 : 700);
      }
    }, reduced ? 120 : 650);
    return () => clearInterval(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function create() {
    const planName = (name.trim() || suggestNames(answers, t)[0]).slice(0, 28);
    setName(planName);
    saveProfile({ answers, planName, createdAt: new Date().toISOString() });
    setPhase("ready");
  }

  const bar = (
    <div className="px-4 pt-2" aria-hidden="true">
      <div className="h-1 overflow-hidden rounded-full bg-border">
        <div className="h-full rounded-full bg-accent" style={{ width: `${((step + 1) / total) * 100}%`, transition: "width 400ms cubic-bezier(.22,1,.36,1)" }} />
      </div>
    </div>
  );

  if (phase === "ask") {
    const sel = Array.isArray(picked) ? picked : [picked];
    const header = (
      <div className="flex items-center justify-between px-4 py-2 text-sm text-faint">
        <button type="button" onClick={() => (i > 0 ? setI(i - 1) : router.push("/"))} className="min-h-11 pe-4 text-muted transition-colors hover:text-text">{t("Back")}</button>
        <span className="flex items-center gap-3">
          {dev && <button type="button" onClick={skipAll} className="min-h-11 rounded-md px-2 text-[13px] text-accent underline-offset-2 hover:underline">{t("Skip all (dev)")}</button>}
          <span className="figure" aria-live="polite">{item.t === "q" ? t("{a} of {b}", { a: item.n, b: QUESTIONS.length }) : t("A quick fact")}</span>
        </span>
      </div>
    );

    if (item.t === "f") {
      const f = item.fact;
      const line = f.personal?.(answers, t);
      return (
        <div className="screen mx-auto flex w-full max-w-md flex-col">
          {bar}
          {header}
          <div className="flex flex-1 flex-col px-4 pb-4">
            <div key={`fact-${f.after}`} className="reveal my-auto">
              <p className="text-sm text-faint">{t("You are not doing this blind")}</p>
              <p className="mt-2 font-display text-[44px] leading-[46px] text-accent">{t(f.stat)}</p>
              <p className="mt-4 text-[17px] leading-7">{t(f.body)}</p>
              <p className="mt-2 text-[12px] text-faint">{t(f.source)}</p>
              {line && <p className="mt-5 rounded-md bg-surface p-3 text-[15px] leading-6">{line}</p>}
            </div>
            <Button className="w-full" onClick={next}>{t("Continue")}</Button>
          </div>
        </div>
      );
    }

    const qq = item.q;
    return (
      <div className="screen mx-auto flex w-full max-w-md flex-col">
        {bar}
        {header}
        <div className="flex flex-1 flex-col px-4 pb-4">
          <h1 key={qq.id} className="reveal font-display text-[28px] leading-[32px]">{t(qq.title)}</h1>
          {qq.hint && <p className="mt-1 text-sm text-faint">{t(qq.hint)}</p>}

          {qq.kind === "slider" && (
            <div className="my-auto">
              <p className="figure text-center font-display text-[72px] leading-none text-accent" aria-live="polite">{String(answers[qq.id] ?? 5)}</p>
              <input
                type="range" min={1} max={10} step={1}
                value={Number(answers[qq.id] ?? 5)}
                onChange={(e) => setAnswers({ ...answers, [qq.id]: e.target.value })}
                aria-label={t(qq.title)}
                className="mt-8 h-8 w-full accent-[var(--color-accent)]"
              />
              <div className="flex justify-between text-[13px] text-faint"><span>{t("Not at all")}</span><span>{t("Completely")}</span></div>
            </div>
          )}

          {qq.kind === "hold" && (
            <div className="my-auto flex flex-col items-center gap-4">
              <button
                type="button"
                onPointerDown={startHold}
                onPointerUp={stopHold}
                onPointerLeave={stopHold}
                onPointerCancel={stopHold}
                onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) startHold(); }}
                onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") stopHold(); }}
                className="relative h-32 w-32 touch-none select-none overflow-hidden rounded-full border border-border-input bg-surface text-[16px]"
                aria-label={t("Press and hold to commit")}
              >
                <span className="absolute inset-x-0 bottom-0 bg-accent" style={{ height: `${hold * 100}%` }} aria-hidden="true" />
                <span className={`relative ${hold > 0.5 ? "text-on-accent" : ""}`}>{hold >= 1 ? t("Committed") : t("Hold")}</span>
              </button>
              <p className="text-sm text-muted">{t("Keep holding until it fills.")}</p>
            </div>
          )}

          {!qq.kind && (
            <div className="mt-5 flex flex-col gap-2" role={qq.multi ? "group" : "radiogroup"} aria-label={t(qq.title)}>
              {qq.options.map((o, k) => {
                const on = sel.includes(o);
                return (
                  <button
                    key={o}
                    type="button"
                    role={qq.multi ? "checkbox" : "radio"}
                    aria-checked={on}
                    onClick={() => choose(o)}
                    style={{ ["--d" as string]: `${k * 40}ms` }}
                    className={`reveal flex min-h-12 items-center justify-between rounded-md px-4 text-start text-[16px] transition-colors duration-150 ${on ? "bg-accent text-on-accent" : "bg-surface hover:bg-raised"}`}
                  >
                    <span>{t(o)}</span>
                    {on && <span aria-hidden="true">✓</span>}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-auto pt-4">
            {(qq.multi || qq.kind === "slider") && <Button className="w-full" disabled={qq.multi && sel.length === 0} onClick={() => { if (qq.kind === "slider" && !answers[qq.id]) setAnswers({ ...answers, [qq.id]: "5" }); next(); }}>{t("Continue")}</Button>}
          </div>
        </div>
      </div>
    );
  }

  if (phase === "build") {
    const L = BUILD_LINES(answers, t);
    return (
      <div className="screen mx-auto flex w-full max-w-md flex-col">
        {bar}
        <div className="flex flex-1 flex-col justify-center px-4 pb-16">
          <h1 className="font-display text-[28px] leading-[32px]">{t("Building your plan")}</h1>
          <ul className="mt-6 flex flex-col gap-3" aria-live="polite">
            {L.map((ln, k) => (
              <li key={ln} className={`flex items-center gap-3 transition-opacity duration-300 ${k < lines ? "opacity-100" : "opacity-25"}`}>
                <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[12px] ${k < lines ? "bg-accent text-on-accent" : "border border-border-input"}`} aria-hidden="true">{k < lines ? "✓" : ""}</span>
                <span>{ln}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  if (phase === "name") {
    const sugg = suggestNames(answers, t);
    return (
      <div className="screen mx-auto flex w-full max-w-md flex-col">
        {bar}
        <form className="flex flex-1 flex-col px-4 pb-4 pt-8" onSubmit={(e) => { e.preventDefault(); create(); }}>
          <h1 className="reveal font-display text-[28px] leading-[32px]">{t("Name your plan")}</h1>
          <p className="mt-2 text-muted">{t("It is yours now. Pick a name you will want to open every day.")}</p>
          <label htmlFor="plan" className="mt-6 text-sm text-faint">{t("Plan name")}</label>
          <input id="plan" value={name} onChange={(e) => setName(e.target.value)} maxLength={28} placeholder={sugg[0]} autoComplete="off"
            className="mt-1 min-h-12 rounded-md border border-border-input bg-surface px-4 text-[18px] outline-none focus:border-accent" />
          <div className="mt-3 flex flex-wrap gap-2">
            {sugg.map((s) => (
              <button key={s} type="button" onClick={() => setName(s)} className="min-h-10 rounded-md bg-surface px-3 text-sm transition-colors hover:bg-raised">{s}</button>
            ))}
          </div>
          <div className="mt-auto pt-4"><Button type="submit" className="w-full">{t("Create my plan")}</Button></div>
        </form>
      </div>
    );
  }

  const goals = Array.isArray(answers.goals) ? (answers.goals as string[]) : [];
  return (
    <div className="screen mx-auto flex w-full max-w-md flex-col">
      {bar}
      <div className="flex flex-1 flex-col px-4 pb-4 pt-8">
        <p className="reveal text-sm text-faint">{t("Your plan is ready")}</p>
        <h1 className="reveal mt-1 font-display text-[40px] leading-[42px]" style={{ ["--d" as string]: "60ms" }}>{name}</h1>
        <dl className="reveal mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 rounded-md bg-surface p-4 text-[16px]" style={{ ["--d" as string]: "120ms" }}>
          <dt className="text-faint">{t("Length")}</dt><dd>{t("30 days")}</dd>
          <dt className="text-faint">{t("Each day")}</dt><dd className="figure">{t("{n} minutes", { n: minutesOf(answers) })}</dd>
          <dt className="text-faint">{t("Focus")}</dt><dd>{goals.length ? goals.map((x) => t(x)).join(", ") : t("General glow")}</dd>
          <dt className="text-faint">{t("Next")}</dt><dd>{t("One selfie to set your starting point")}</dd>
        </dl>
        <p className="reveal mt-4 text-sm text-muted" style={{ ["--d" as string]: "180ms" }}>{t("Your answers shape the routine. The selfie gives it a starting score.")}</p>
        <div className="mt-auto flex flex-col gap-2 pt-4">
          <Button className="w-full" onClick={() => router.push("/scan")}>{t("Take my selfie")}</Button>
          <Button variant="ghost" className="w-full" onClick={() => { setPhase("ask"); setI(0); }}>{t("Change my answers")}</Button>
        </div>
      </div>
    </div>
  );
}
