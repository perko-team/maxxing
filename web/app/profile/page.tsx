"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, EmptyState, LinkButton } from "@/components/ui";
import { clearAll, dayLogs, latestScan } from "@/lib/store";
import { clearProfile, getProfile, saveProfile } from "@/lib/profile";
import type { Scan } from "@/lib/types";

const DAY_MS = 86_400_000;

export default function Profile() {
  const router = useRouter();
  const [scan, setScan] = useState<Scan | null | undefined>(undefined);
  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);
  const [armed, setArmed] = useState<"new" | "delete" | null>(null);
  const [tasks, setTasks] = useState(0);
  const [day, setDay] = useState(1);

  useEffect(() => {
    const s = latestScan() ?? null;
    const p = getProfile();
    setScan(s);
    setName(p?.planName ?? "");
    setTasks(Object.values(dayLogs()).reduce((n, d) => n + d.done, 0));
    const start = new Date(p?.createdAt ?? s?.createdAt ?? Date.now());
    const mid = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    setDay(Math.min(30, Math.max(1, Math.floor((mid(new Date()) - mid(start)) / DAY_MS) + 1)));
  }, []);

  if (scan === undefined) return <div className="mx-auto mt-10 h-48 max-w-md animate-pulse rounded-md bg-surface" aria-label="Loading" />;
  if (scan === null) return <EmptyState title="No plan yet." action={<LinkButton href="/start">Build my plan</LinkButton>} />;

  const rename = () => {
    const p = getProfile();
    const next = name.trim().slice(0, 28);
    if (!p || !next) return;
    saveProfile({ ...p, planName: next });
    setName(next);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };
  const wipe = (to: string) => { clearAll(); clearProfile(); try { window.localStorage.removeItem("gl.have"); } catch { /* ignore */ } router.push(to); };

  return (
    <div className="screen-fit mx-auto flex max-w-md flex-col gap-4 px-4 pb-4 pt-2">
      <h1 className="font-display text-[28px] leading-8">Profile</h1>

      <section className="rounded-md bg-surface p-4" aria-label="Plan summary">
        <div className="flex justify-between text-sm"><span className="text-faint">Day</span><span className="figure">{day} of 30</span></div>
        <div className="mt-2 flex justify-between text-sm"><span className="text-faint">Tasks done</span><span className="figure">{tasks}</span></div>
        <div className="mt-2 flex justify-between text-sm"><span className="text-faint">Starting score</span><span className="figure">{scan.analysis.overall_score}</span></div>
      </section>

      <section aria-label="Plan name">
        <label htmlFor="plan-name" className="text-sm text-faint">Plan name</label>
        <div className="mt-1 flex gap-2">
          <input
            id="plan-name"
            value={name}
            maxLength={28}
            onChange={(e) => setName(e.target.value)}
            className="min-h-12 min-w-0 flex-1 rounded-md border border-border-input bg-surface px-3 text-[16px] outline-none focus-visible:border-accent"
          />
          <Button variant="secondary" onClick={rename} disabled={!name.trim()}>{saved ? "Saved" : "Save"}</Button>
        </div>
      </section>

      <div className="mt-auto flex flex-col gap-2">
        <LinkButton href="/products" variant="secondary">What you need</LinkButton>
        <LinkButton href="/scan" variant="secondary">Measure again</LinkButton>
        <Button variant="secondary" onClick={() => (armed === "new" ? wipe("/start") : setArmed("new"))}>
          {armed === "new" ? "Tap again: erase this plan and start new" : "Start a new plan"}
        </Button>
        <Button variant="ghost" onClick={() => (armed === "delete" ? wipe("/") : setArmed("delete"))}>
          {armed === "delete" ? "Tap again to delete everything" : "Delete my data"}
        </Button>
      </div>
    </div>
  );
}
