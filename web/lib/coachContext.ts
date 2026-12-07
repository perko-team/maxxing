import { dayLogs, isTaskDone, latestScan, todayKey } from "./store";
import { getProfile } from "./profile";
import { currentSubscription } from "./push";

/** A short plain-text summary of the person, built in the browser and sent with each coach message. */
export async function buildCoachContext(): Promise<string> {
  const scan = latestScan();
  const profile = getProfile();
  const lines: string[] = [];
  if (profile) {
    lines.push(`Plan name: ${profile.planName}.`);
    const a = profile.answers ?? {};
    const keep = ["age", "gender", "skin", "tone", "concerns", "goals", "sleep", "water", "sun", "routine", "hair", "minutes", "budget", "block"];
    const bits = keep.filter((k) => a[k] !== undefined && a[k] !== "").map((k) => `${k}: ${Array.isArray(a[k]) ? (a[k] as string[]).join(", ") : a[k]}`);
    if (bits.length) lines.push(`Their answers: ${bits.join("; ")}.`);
  }
  if (scan) {
    const an = scan.analysis;
    lines.push(`Latest scan score ${an.overall_score}/100${an.overall_potential ? `, potential ${an.overall_potential}` : ""}.`);
    if (an.metrics?.length) lines.push(`Metrics (now to potential): ${an.metrics.map((m) => `${m.label} ${m.current} to ${m.potential}`).join("; ")}.`);
    if (an.weaknesses?.length) lines.push(`Things to improve: ${an.weaknesses.map((w) => w.name).join(", ")}.`);
    if (an.strengths?.length) lines.push(`Strengths: ${an.strengths.map((w) => w.name).join(", ")}.`);
    const today = todayKey();
    const steps = an.routine;
    lines.push("Routine steps, numbered from 0 (use these numbers in actions):");
    steps.forEach((s, i) => lines.push(`${i}. ${s.text} [${s.frequency}, ${s.minutes ?? 3} min, ${isTaskDone(scan.id, today, i) ? "done today" : "not done today"}]`));
  }
  let remind = "off";
  try {
    const sub = await currentSubscription();
    if (sub) remind = `on, daily at ${window.localStorage.getItem("gl.remind") ?? "20:00"}`;
  } catch { /* ignore */ }
  lines.push(`Daily reminder: ${remind}.`);
  const days = Object.values(dayLogs()).filter((d) => d.done > 0).length;
  if (days) lines.push(`Days with at least one step done: ${days}.`);
  return lines.join("\n") || "No scan yet.";
}
