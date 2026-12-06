/** Local date (YYYY-MM-DD) and minutes since midnight in a time zone. */
export function localParts(now: Date, tz: string): { date: string; minutes: number } {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const p = Object.fromEntries(f.formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}

/**
 * Due when the local time is inside the 30 minutes after the chosen time and nothing was sent today.
 * The job runs every 15 minutes, so the window tolerates one missed run.
 */
export function isDue(now: Date, remindAt: string, tz: string, lastSentOn: string | null): boolean {
  const [h, m] = remindAt.split(":").map(Number);
  const want = h * 60 + m;
  let local;
  try { local = localParts(now, tz); } catch { return false; }
  if (lastSentOn === local.date) return false;
  const late = local.minutes - want;
  return late >= 0 && late < 30;
}
