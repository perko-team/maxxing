import type { Action } from "./actions";
import { guideFor } from "./guides";
import { disableReminder, enableReminder } from "./push";
import { getProfile, saveProfile } from "./profile";
import { latestScan, setRoutine } from "./store";
import type { Lang } from "./i18n";

type T = (text: string, params?: Record<string, string | number>) => string;

/** One-line description shown on the Apply chip. */
export function describeAction(a: Action, t: T): string {
  const steps = latestScan()?.analysis.routine ?? [];
  const stepText = (i: number) => (steps[i] ? t(steps[i].text) : `#${i + 1}`);
  switch (a.type) {
    case "set_reminder": return t("Remind me every day at {time}", { time: a.time });
    case "reminder_off": return t("Turn off the daily reminder");
    case "rename_plan": return t("Rename the plan to {name}", { name: a.name });
    case "set_minutes": return t("Shorten the plan to about {n} minutes a day", { n: a.minutes });
    case "edit_step": return t("Change step: {from} to {to}", { from: stepText(a.index), to: a.text });
    case "remove_step": return t("Remove step: {text}", { text: stepText(a.index) });
    case "add_step": return t("Add step: {text}", { text: a.text });
  }
}

/** Applies one action to the saved plan. Throws an English message that the UI translates. */
export async function applyAction(a: Action, lang: Lang): Promise<void> {
  const scan = latestScan();
  const profile = getProfile();
  switch (a.type) {
    case "set_reminder": {
      await enableReminder(a.time, profile?.planName, lang);
      try { window.localStorage.setItem("gl.remind", a.time); } catch { /* ignore */ }
      return;
    }
    case "reminder_off":
      await disableReminder();
      return;
    case "rename_plan":
      if (!profile) throw new Error("No plan yet.");
      saveProfile({ ...profile, planName: a.name });
      return;
    case "set_minutes": {
      if (!scan) throw new Error("No plan yet.");
      if (profile) saveProfile({ ...profile, answers: { ...profile.answers, minutes: `${a.minutes} minutes` } });
      // Drop daily steps from the end until the day fits, but always keep at least two.
      const routine = [...scan.analysis.routine];
      const daily = () => routine.filter((s) => s.frequency === "daily");
      const total = () => daily().reduce((n, s) => n + guideFor(s).minutes, 0);
      let last = -1;
      while (total() > a.minutes && daily().length > 2) {
        for (let i = routine.length - 1; i >= 0; i--) if (routine[i].frequency === "daily") { last = i; break; }
        routine.splice(last, 1);
      }
      setRoutine(scan.id, routine);
      return;
    }
    case "edit_step": {
      if (!scan || !scan.analysis.routine[a.index]) throw new Error("That step no longer exists.");
      const routine = scan.analysis.routine.map((s, i) => (i === a.index ? { ...s, text: a.text, how: undefined } : s));
      setRoutine(scan.id, routine);
      return;
    }
    case "remove_step": {
      if (!scan || !scan.analysis.routine[a.index]) throw new Error("That step no longer exists.");
      if (scan.analysis.routine.length <= 2) throw new Error("Keep at least two steps in the plan.");
      setRoutine(scan.id, scan.analysis.routine.filter((_, i) => i !== a.index), a.index);
      return;
    }
    case "add_step": {
      if (!scan) throw new Error("No plan yet.");
      if (scan.analysis.routine.length >= 10) throw new Error("The plan is full. Remove a step first.");
      setRoutine(scan.id, [...scan.analysis.routine, { category: a.category, text: a.text, frequency: a.frequency, minutes: a.minutes }]);
      return;
    }
  }
}
