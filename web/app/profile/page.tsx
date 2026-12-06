"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, EmptyState, LinkButton } from "@/components/ui";
import { clearAll, dayLogs, latestScan } from "@/lib/store";
import { clearProfile, getProfile, saveProfile } from "@/lib/profile";
import { currentSubscription, disableReminder, enableReminder, pushSupport, type PushSupport } from "@/lib/push";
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
  const [support, setSupport] = useState<PushSupport>("unsupported");
  const [on, setOn] = useState(false);
  const [time, setTime] = useState("20:00");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    const s = latestScan() ?? null;
    const p = getProfile();
    setScan(s);
    setName(p?.planName ?? "");
    setSupport(pushSupport());
    try { setTime(window.localStorage.getItem("gl.remind") ?? "20:00"); } catch { /* ignore */ }
    void currentSubscription().then((s) => setOn(!!s)).catch(() => {});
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
  const toggleReminder = async () => {
    setBusy(true);
    setNote("");
    try {
      if (on) {
        await disableReminder();
        setOn(false);
        setNote("Reminder turned off.");
      } else {
        await enableReminder(time, getProfile()?.planName);
        try { window.localStorage.setItem("gl.remind", time); } catch { /* ignore */ }
        setOn(true);
        setNote(`We will remind you every day at ${time}.`);
      }
    } catch (e) {
      setNote(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };
  const changeTime = async (t: string) => {
    setTime(t);
    if (on) { // re-save with the new time
      try { await enableReminder(t, getProfile()?.planName); window.localStorage.setItem("gl.remind", t); setNote(`Reminder moved to ${t}.`); } catch { setNote("Could not change the time."); }
    }
  };
  const supportNote: Record<PushSupport, string> = {
    ok: "",
    "no-key": "Reminders are not set up on this server yet.",
    unsupported: "This browser cannot show reminders.",
    "ios-install": "On iPhone, tap Share, then Add to Home Screen, and open the app from there to turn reminders on.",
    denied: "Notifications are blocked. Allow them in your browser settings.",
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

      <section aria-label="Daily reminder" className="rounded-md bg-surface p-3">
        <div className="flex items-center gap-2">
          <label htmlFor="remind-time" className="text-sm text-faint">Remind me at</label>
          <input id="remind-time" type="time" value={time} onChange={(e) => void changeTime(e.target.value)} className="min-h-10 rounded-md border border-border-input bg-bg px-2 text-[16px]" />
          <Button variant={on ? "secondary" : "primary"} className="ms-auto min-h-10 whitespace-nowrap px-3" onClick={toggleReminder} disabled={busy || support !== "ok"}>
            {busy ? "..." : on ? "Turn off" : "Turn on"}
          </Button>
        </div>
        {(support !== "ok" || note) && <p className="mt-2 text-[13px] leading-5 text-muted" aria-live="polite">{support !== "ok" ? supportNote[support] : note}</p>}
      </section>

      <div className="mt-auto flex flex-col gap-2">
        <div className="grid grid-cols-2 gap-2">
          <LinkButton href="/products" variant="secondary">What you need</LinkButton>
          <LinkButton href="/scan" variant="secondary">Measure again</LinkButton>
        </div>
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
