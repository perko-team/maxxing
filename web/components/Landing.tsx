"use client";
import { useEffect, useRef, useState } from "react";
import { Radar, ScoreDial } from "./charts";

const AXES = [
  { label: "Symmetry", value: 78 },
  { label: "Skin", value: 64 },
  { label: "Jawline", value: 71 },
  { label: "Grooming", value: 58 },
  { label: "Harmony", value: 83 },
];
const TASKS = [
  ["Wash your face morning and evening", true],
  ["Apply sunscreen before going out", true],
  ["Drink water through the day", false],
  ["Check your posture: chin level, shoulders back", false],
] as const;

/* ---- interface fragments, built as the real product screens ---- */
function ScoreFrag() {
  return (
    <div className="lp-ui" data-ui>
      <div className="flex items-center gap-4">
        <ScoreDial value={72} label="overall" size={128} />
        <div>
          <p className="k">Perceived age</p>
          <p className="fig text-[2rem] leading-9">26</p>
          <p className="k mt-1">Scanned 4 Dec</p>
        </div>
      </div>
    </div>
  );
}
function RadarFrag() {
  return (
    <div className="lp-ui" data-ui>
      <p className="k mb-2">Five measures, latest scan</p>
      <Radar axes={AXES} size={260} previous={[70, 60, 66, 52, 80]} />
      <p className="k mt-2 text-center">Dashed: previous scan, 27 Nov</p>
    </div>
  );
}
function RoutineFrag() {
  return (
    <div className="lp-ui" data-ui>
      <p className="k">Today, 2 of 4 done</p>
      <ul className="mt-3 flex flex-col gap-2">
        {TASKS.map(([t, done]) => (
          <li key={t} className="flex gap-3 rounded-[4px] bg-raised p-3 text-[0.9375rem] leading-5">
            <span className={`mt-0.5 h-4 w-4 shrink-0 rounded-[3px] ${done ? "bg-accent" : "border border-border-input"}`} aria-hidden="true" />
            <span className={done ? "text-faint line-through" : ""}>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
function PrivacyFrag() {
  return (
    <div className="lp-ui" data-ui>
      <p className="k">What happens to your photo</p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[0.9375rem]">
        <dt className="text-faint">Resized</dt><dd>On your phone, before sending</dd>
        <dt className="text-faint">Analysed</dt><dd>Once, by the vision model</dd>
        <dt className="text-faint">Stored</dt><dd>Never. Not on our server.</dd>
        <dt className="text-faint">Kept</dt><dd>Only the scores and your routine, on this device</dd>
      </dl>
    </div>
  );
}
function TrendFrag() {
  const pts = [58, 61, 63, 62, 67, 72];
  const w = 300, h = 110;
  const xy = pts.map((v, i) => [12 + (i / 5) * (w - 24), h - 12 - ((v - 50) / 30) * (h - 24)]);
  return (
    <div className="lp-ui" data-ui>
      <p className="k">Overall score, last six scans</p>
      <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 w-full" role="img" aria-label="Score rose from 58 to 72 over six scans">
        <path d={xy.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ")} fill="none" stroke="var(--color-text-muted)" strokeWidth="1.5" />
        <circle cx={xy[5][0]} cy={xy[5][1]} r="4.5" fill="var(--color-accent)" />
      </svg>
      <p className="mt-2 text-[0.9375rem]">Up 14 points in five weeks.</p>
    </div>
  );
}

/* ---- behaviour ---- */
function useSeen() {
  useEffect(() => {
    const els = document.querySelectorAll(".in");
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("seen"), io.unobserve(e.target))),
      { threshold: 0.15 },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

function Showcase() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0);
  const items = [
    { f: <ScoreFrag />, n: "A score you can read", t: "One overall number and a perceived age, with the date of the scan." },
    { f: <RadarFrag />, n: "Five measures, not one", t: "Symmetry, skin, jawline, grooming and harmony, compared with your last scan." },
    { f: <RoutineFrag />, n: "Today, in four lines", t: "Small habits drawn from your results. Tick them off as you go." },
    { f: <TrendFrag />, n: "Progress over time", t: "Each scan adds a point. Watch the trend, not the single day." },
    { f: <PrivacyFrag />, n: "Your photo stays yours", t: "It is analysed once and deleted. Only the numbers stay on your device." },
  ];
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setOn(Number((e.target as HTMLElement).dataset.i))),
      { root: el, threshold: 0.7 },
    );
    el.querySelectorAll(".panel").forEach((p) => io.observe(p));
    return () => io.disconnect();
  }, []);
  const go = (d: number) => {
    const el = ref.current?.querySelectorAll(".panel")[Math.min(items.length - 1, Math.max(0, on + d))];
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };
  return (
    <section className="lp-section bg-surface" aria-label="What you get">
      <div className="lp-col"><h2 className="in">What you get after one scan</h2></div>
      <div ref={ref} className="row-snap mt-12" tabIndex={0} onKeyDown={(e) => (e.key === "ArrowRight" ? go(1) : e.key === "ArrowLeft" ? go(-1) : null)}>
        {items.map((it, i) => (
          <div key={i} className={`panel ${i === on ? "on" : ""}`} data-i={i}>{it.f}</div>
        ))}
      </div>
      <div className="lp-col mt-8 flex flex-wrap items-start justify-between gap-6">
        <div aria-live="polite" className="max-w-[24ch]">
          <p className="font-display text-2xl leading-tight">{items[on].n}</p>
          <p className="mt-2 text-base text-muted">{items[on].t}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => go(-1)} className="lp-btn" style={{ background: "var(--color-raised)", color: "var(--color-text)" }} aria-label="Previous">Back</button>
          <button type="button" onClick={() => go(1)} className="lp-btn" style={{ background: "var(--color-raised)", color: "var(--color-text)" }} aria-label="Next">Next</button>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const [on, setOn] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setOn(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);
  const steps = [
    ["Take one selfie.", "Face the light, look straight ahead, one person only."],
    ["Read what it found.", "A score, five measures, strengths and what to work on."],
    ["Do today's few things.", "Short habits from your results, with a tick for each."],
  ];
  return (
    <section className="lp-section" aria-labelledby="how">
      <div className="mx-auto w-[min(1180px,calc(100%-2*var(--gutter)))]">
        <h2 id="how" className="in">How it works</h2>
        <div className="pin mt-10">
          <div>
            {steps.map(([a, b], i) => (
              <div key={a} ref={(el) => { refs.current[i] = el; }} data-i={i} className={`stmt in ${i === on ? "on" : ""}`}>
                <h3>{a}</h3>
                <p className="mt-3 text-base">{b}</p>
              </div>
            ))}
          </div>
          <div className="stage">
            <div className="states rounded-md bg-surface p-6 sm:p-10">
              <div className={on === 0 ? "on" : ""} aria-hidden={on !== 0}>
                <div className="lp-ui" data-ui style={{ background: "var(--color-raised)" }}>
                  <p className="k">Add a selfie</p>
                  <div className="mt-3 flex aspect-[3/4] max-h-[360px] items-center justify-center rounded-[4px] bg-surface text-faint">No photo yet</div>
                  <div className="mt-3 rounded-[4px] bg-accent py-3 text-center font-semibold text-on-accent">Take or upload a photo</div>
                </div>
              </div>
              <div className={on === 1 ? "on" : ""} aria-hidden={on !== 1}><RadarFrag /></div>
              <div className={on === 2 ? "on" : ""} aria-hidden={on !== 2}><RoutineFrag /></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const FAQ: [string, string][] = [
  ["Is my photo stored?", "No. It is resized on your device, analysed once and thrown away. We keep only the scores and your routine, on your device."],
  ["Who is this for?", "Anyone who wants a simple read on their skin and features and a few habits to follow. It is not for diagnosing anything."],
  ["How accurate is it?", "It is an AI estimate from one photo. Light, angle and expression change it. Treat it as a rough guide, not a verdict."],
  ["Is it medical advice?", "No. If something worries you about your skin, ask a doctor or a dermatologist."],
  ["What does it cost?", "This is a portfolio project, so it is free. There is no payment anywhere in it."],
  ["Can I delete my data?", "Yes. One button on the routine page clears every scan and every tick from your device."],
  ["What does a scan measure?", "Symmetry, skin, jawline, grooming and overall harmony, plus a perceived age."],
  ["How often should I scan?", "Weekly is plenty. Skin changes slowly, and one good week of habits shows up in a few."],
];

export function Landing() {
  useSeen();
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => document.visibilityState === "visible" && setFrame((f) => (f + 1) % 3), 6000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="lp">
      <section className="pb-16 pt-[14vh]" aria-label="Introduction">
        <div className="lp-col grid items-start gap-14 lg:grid-cols-[5fr_6fr]">
          <div>
            <h1 className="in seen" style={{ ["--d" as string]: "0ms" }}>One selfie. One small daily plan.</h1>
            <p className="in seen mt-6 max-w-[32rem]" style={{ ["--d" as string]: "80ms" }}>
              Glow Lab gives you an AI estimate of your skin and features from one photo, then a short routine for today. The photo is deleted after the scan.
            </p>
            <div className="in seen mt-8 flex flex-wrap items-center gap-6" style={{ ["--d" as string]: "160ms" }}>
              <a href="/scan" className="lp-btn">Start a scan</a>
              <a href="/routine" className="lp-link">My routine</a>
            </div>
          </div>
          <div className="states in seen" style={{ ["--d" as string]: "240ms" }} aria-label="Example screens">
            <div className={frame === 0 ? "on" : ""}><ScoreFrag /><div className="mt-4"><TrendFrag /></div></div>
            <div className={frame === 1 ? "on" : ""}><RoutineFrag /></div>
            <div className={frame === 2 ? "on" : ""}><RadarFrag /></div>
          </div>
        </div>
      </section>

      <Showcase />
      <HowItWorks />

      <section className="lp-section" aria-labelledby="faq">
        <div className="mx-auto grid w-[min(1180px,calc(100%-2*var(--gutter)))] gap-10 md:grid-cols-[3fr_9fr]">
          <h2 id="faq" className="in">Questions</h2>
          <div className="faq">
            {FAQ.map(([q, a], i) => <p key={q} className="in" style={{ ["--d" as string]: `${i * 50}ms` }}><b>{q}</b> {a}</p>)}
          </div>
        </div>
      </section>

      <section className="pb-24 pt-8" aria-label="Start">
        <div className="lp-col">
          <p className="in max-w-[34ch]">Take your first scan now. It takes about a minute and nothing is saved.</p>
          <div className="in mt-6" style={{ ["--d" as string]: "80ms" }}><a href="/scan" className="lp-btn">Start a scan</a></div>
        </div>
      </section>

      <footer className="foot in">
        <span>A portfolio project</span>
        <nav aria-label="Footer" className="flex gap-6"><a href="/scan">Scan</a><a href="/routine">Routine</a></nav>
        <span>2026 · Photos are never stored</span>
      </footer>
    </div>
  );
}
