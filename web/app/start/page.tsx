"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { QUESTIONS, minutesOf, suggestNames, type Answers } from "@/lib/questions";
import { saveProfile } from "@/lib/profile";

type Phase = "ask" | "build" | "name" | "ready";

const BUILD_LINES = (a: Answers) => [
  "Reading your answers",
  `Matching steps to ${Array.isArray(a.goals) && a.goals.length ? String(a.goals[0]).toLowerCase() : "your goals"}`,
  `Fitting it into ${minutesOf(a)} minutes a day`,
  "Adding sleep, water and sun habits",
  "Putting your 30 days in order",
];

export default function Start() {
  const router = useRouter();
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [phase, setPhase] = useState<Phase>("ask");
  const [lines, setLines] = useState(0);
  const [name, setName] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const q = QUESTIONS[i];
  const picked = (answers[q?.id] ?? (q?.multi ? [] : "")) as string | string[];
  const total = QUESTIONS.length + 2;
  const step = phase === "ask" ? i : phase === "build" ? QUESTIONS.length : QUESTIONS.length + 1;

  useEffect(() => () => clearTimeout(timer.current), []);

  function next() {
    if (i + 1 < QUESTIONS.length) setI(i + 1);
    else setPhase("build");
  }
  function choose(opt: string) {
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
    const n = BUILD_LINES(answers).length;
    let k = 0;
    const t = setInterval(() => {
      k += 1;
      setLines(k);
      if (k >= n) {
        clearInterval(t);
        setTimeout(() => setPhase("name"), reduced ? 100 : 700);
      }
    }, reduced ? 120 : 650);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function create() {
    const planName = (name.trim() || suggestNames(answers)[0]).slice(0, 28);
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
    return (
      <div className="screen mx-auto flex w-full max-w-md flex-col">
        {bar}
        <div className="flex items-center justify-between px-4 py-2 text-sm text-faint">
          <button type="button" onClick={() => (i > 0 ? setI(i - 1) : router.push("/"))} className="min-h-11 pr-4 text-muted transition-colors hover:text-text">Back</button>
          <span className="figure" aria-live="polite">{i + 1} of {QUESTIONS.length}</span>
        </div>
        <div className="flex flex-1 flex-col px-4 pb-4">
          <h1 key={q.id} className="reveal font-display text-[28px] leading-[32px]">{q.title}</h1>
          {q.hint && <p className="mt-1 text-sm text-faint">{q.hint}</p>}
          <div className="mt-5 flex flex-col gap-2" role={q.multi ? "group" : "radiogroup"} aria-label={q.title}>
            {q.options.map((o, k) => {
              const on = sel.includes(o);
              return (
                <button
                  key={o}
                  type="button"
                  role={q.multi ? "checkbox" : "radio"}
                  aria-checked={on}
                  onClick={() => choose(o)}
                  style={{ ["--d" as string]: `${k * 40}ms` }}
                  className={`reveal flex min-h-12 items-center justify-between rounded-md px-4 text-left text-[16px] transition-colors duration-150 ${on ? "bg-accent text-on-accent" : "bg-surface hover:bg-raised"}`}
                >
                  <span>{o}</span>
                  {on && <span aria-hidden="true">✓</span>}
                </button>
              );
            })}
          </div>
          <div className="mt-auto pt-4">
            {q.multi && <Button className="w-full" disabled={sel.length === 0} onClick={next}>Continue</Button>}
          </div>
        </div>
      </div>
    );
  }

  if (phase === "build") {
    const L = BUILD_LINES(answers);
    return (
      <div className="screen mx-auto flex w-full max-w-md flex-col">
        {bar}
        <div className="flex flex-1 flex-col justify-center px-4 pb-16">
          <h1 className="font-display text-[28px] leading-[32px]">Building your plan</h1>
          <ul className="mt-6 flex flex-col gap-3" aria-live="polite">
            {L.map((t, k) => (
              <li key={t} className={`flex items-center gap-3 transition-opacity duration-300 ${k < lines ? "opacity-100" : "opacity-25"}`}>
                <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[12px] ${k < lines ? "bg-accent text-on-accent" : "border border-border-input"}`} aria-hidden="true">{k < lines ? "✓" : ""}</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  if (phase === "name") {
    const sugg = suggestNames(answers);
    return (
      <div className="screen mx-auto flex w-full max-w-md flex-col">
        {bar}
        <form className="flex flex-1 flex-col px-4 pb-4 pt-8" onSubmit={(e) => { e.preventDefault(); create(); }}>
          <h1 className="reveal font-display text-[28px] leading-[32px]">Name your plan</h1>
          <p className="mt-2 text-muted">It is yours now. Pick a name you will want to open every day.</p>
          <label htmlFor="plan" className="mt-6 text-sm text-faint">Plan name</label>
          <input id="plan" value={name} onChange={(e) => setName(e.target.value)} maxLength={28} placeholder={sugg[0]} autoComplete="off"
            className="mt-1 min-h-12 rounded-md border border-border-input bg-surface px-4 text-[18px] outline-none focus:border-accent" />
          <div className="mt-3 flex flex-wrap gap-2">
            {sugg.map((s) => (
              <button key={s} type="button" onClick={() => setName(s)} className="min-h-10 rounded-md bg-surface px-3 text-sm transition-colors hover:bg-raised">{s}</button>
            ))}
          </div>
          <div className="mt-auto pt-4"><Button type="submit" className="w-full">Create my plan</Button></div>
        </form>
      </div>
    );
  }

  const goals = Array.isArray(answers.goals) ? (answers.goals as string[]) : [];
  return (
    <div className="screen mx-auto flex w-full max-w-md flex-col">
      {bar}
      <div className="flex flex-1 flex-col px-4 pb-4 pt-8">
        <p className="reveal text-sm text-faint">Your plan is ready</p>
        <h1 className="reveal mt-1 font-display text-[40px] leading-[42px]" style={{ ["--d" as string]: "60ms" }}>{name}</h1>
        <dl className="reveal mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 rounded-md bg-surface p-4 text-[16px]" style={{ ["--d" as string]: "120ms" }}>
          <dt className="text-faint">Length</dt><dd>30 days</dd>
          <dt className="text-faint">Each day</dt><dd className="figure">{minutesOf(answers)} minutes</dd>
          <dt className="text-faint">Focus</dt><dd>{goals.length ? goals.join(", ") : "General glow"}</dd>
          <dt className="text-faint">Next</dt><dd>One selfie to set your starting point</dd>
        </dl>
        <p className="reveal mt-4 text-sm text-muted" style={{ ["--d" as string]: "180ms" }}>Your answers shape the routine. The selfie gives it a starting score.</p>
        <div className="mt-auto flex flex-col gap-2 pt-4">
          <Button className="w-full" onClick={() => router.push("/scan")}>Take my selfie</Button>
          <Button variant="ghost" className="w-full" onClick={() => { setPhase("ask"); setI(0); }}>Change my answers</Button>
        </div>
      </div>
    </div>
  );
}
