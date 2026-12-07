"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, EmptyState, LinkButton } from "@/components/ui";
import { clearAll, dayLogs, latestScan } from "@/lib/store";
import { clearProfile, getProfile, saveProfile } from "@/lib/profile";
import { currentSubscription, disableReminder, enableReminder, pushSupport, type PushSupport } from "@/lib/push";
import type { Scan } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

const DAY_MS = 86_400_000;

export default function Profile() {
  const router = useRouter();
  const { t, lang, setLang } = useI18n();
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
    const load = () => {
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
    };
    load();
    window.addEventListener("gl:plan-changed", load);
    return () => window.removeEventListener("gl:plan-changed", load);
  }, []);

  if (scan === undefined) return <div className="mx-auto mt-10 h-48 max-w-md animate-pulse rounded-md bg-surface" aria-label={t("Loading")} />;
  if (scan === null) return <EmptyState title={t("No plan yet.")} action={<LinkButton href="/start">{t("Build my plan")}</LinkButton>} />;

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
        setNote(t("Reminder turned off."));
      } else {
        await enableReminder(time, getProfile()?.planName, lang);
        try { window.localStorage.setItem("gl.remind", time); } catch { /* ignore */ }
        setOn(true);
        setNote(t("We will remind you every day at {time}.", { time }));
      }
    } catch (e) {
      setNote(e instanceof Error ? t(e.message) : t("Something went wrong."));
    } finally {
      setBusy(false);
    }
  };
  const changeTime = async (tm: string) => {
    setTime(tm);
    if (on) { // re-save with the new time
      try { await enableReminder(tm, getProfile()?.planName, lang); window.localStorage.setItem("gl.remind", tm); setNote(t("Reminder moved to {time}.", { time: tm })); } catch { setNote(t("Could not change the time.")); }
    }
  };
  const supportNote: Record<PushSupport, string> = {
    ok: "",
    "no-key": t("Reminders are not set up on this server yet."),
    unsupported: t("This browser cannot show reminders."),
    "ios-install": t("On iPhone, tap Share, then Add to Home Screen, and open the app from there to turn reminders on."),
    denied: t("Notifications are blocked. Allow them in your browser settings."),
  };
  const wipe = (to: string) => { clearAll(); clearProfile(); try { window.localStorage.removeItem("gl.have"); } catch { /* ignore */ } router.push(to); };

  return (
    <div className="screen mx-auto flex max-w-md flex-col gap-3 px-4 pb-20 pt-2">
      <h1 className="font-display text-[28px] leading-8">{t("Profile")}</h1>

      <section className="rounded-md bg-surface p-4" aria-label={t("Plan summary")}>
        <div className="flex justify-between text-sm"><span className="text-faint">{t("Day")}</span><span className="figure">{t("{day} of 30", { day })}</span></div>
        <div className="mt-2 flex justify-between text-sm"><span className="text-faint">{t("Tasks done")}</span><span className="figure">{tasks}</span></div>
        <div className="mt-2 flex justify-between text-sm"><span className="text-faint">{t("Starting score")}</span><span className="figure">{scan.analysis.overall_score}</span></div>
      </section>

      <section aria-label={t("Plan name")}>
        <label htmlFor="plan-name" className="text-sm text-faint">{t("Plan name")}</label>
        <div className="mt-1 flex gap-2">
          <input
            id="plan-name"
            value={name}
            maxLength={28}
            onChange={(e) => setName(e.target.value)}
            className="min-h-12 min-w-0 flex-1 rounded-md border border-border-input bg-surface px-3 text-[16px] outline-none focus-visible:border-accent"
          />
          <Button variant="secondary" onClick={rename} disabled={!name.trim()}>{saved ? t("Saved") : t("Save")}</Button>
        </div>
      </section>

      <section aria-label={t("Language")} className="flex items-center justify-between rounded-md bg-surface p-3">
        <span className="text-sm text-faint">{t("Language")}</span>
        <div className="flex gap-1" role="group" aria-label={t("Language")}>
          {([["en", "English"], ["he", "עברית"]] as const).map(([code, label]) => (
            <button key={code} type="button" onClick={() => { setLang(code); if (on) void enableReminder(time, getProfile()?.planName, code).catch(() => {}); }} aria-pressed={lang === code} className={`min-h-10 rounded-md px-3 text-[15px] transition-colors ${lang === code ? "bg-accent text-on-accent" : "bg-raised text-muted hover:text-text"}`}>{label}</button>
          ))}
        </div>
      </section>

      <section aria-label={t("Daily reminder")} className="rounded-md bg-surface p-3">
        <div className="flex items-center gap-2">
          <label htmlFor="remind-time" className="text-sm text-faint">{t("Remind me at")}</label>
          <input id="remind-time" type="time" value={time} onChange={(e) => void changeTime(e.target.value)} className="min-h-10 rounded-md border border-border-input bg-bg px-2 text-[16px]" />
          <Button variant={on ? "secondary" : "primary"} className="ms-auto min-h-10 whitespace-nowrap px-3" onClick={toggleReminder} disabled={busy || support !== "ok"}>
            {busy ? "..." : on ? t("Turn off") : t("Turn on")}
          </Button>
        </div>
        {(support !== "ok" || note) && <p className="mt-2 text-[13px] leading-5 text-muted" aria-live="polite">{support !== "ok" ? supportNote[support] : note}</p>}
      </section>

      <div className="mt-auto flex flex-col gap-2">
        <div className="grid grid-cols-2 gap-2">
          <LinkButton href="/products" variant="secondary">{t("What you need")}</LinkButton>
          <LinkButton href="/scan" variant="secondary">{t("Measure again")}</LinkButton>
        </div>
        <Button variant="secondary" onClick={() => (armed === "new" ? wipe("/start") : setArmed("new"))}>
          {armed === "new" ? t("Tap again: erase this plan and start new") : t("Start a new plan")}
        </Button>
        <Button variant="ghost" onClick={() => (armed === "delete" ? wipe("/") : setArmed("delete"))}>
          {armed === "delete" ? t("Tap again to delete everything") : t("Delete my data")}
        </Button>
      </div>
    </div>
  );
}
