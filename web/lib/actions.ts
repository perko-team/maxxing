// Changes the coach can propose. The person always confirms before anything is applied.
export type Action =
  | { type: "set_reminder"; time: string }
  | { type: "reminder_off" }
  | { type: "rename_plan"; name: string }
  | { type: "set_minutes"; minutes: 5 | 10 | 20 }
  | { type: "edit_step"; index: number; text: string }
  | { type: "remove_step"; index: number }
  | { type: "add_step"; text: string; category: string; minutes: number; frequency: "daily" | "weekly" };

const CATS = ["skin", "hair", "jawline", "style", "habits"];

/** Keeps only well-formed actions, with clamped values. Anything else is dropped. */
export function sanitizeActions(raw: unknown): Action[] {
  if (!Array.isArray(raw)) return [];
  const out: Action[] = [];
  for (const a of raw.slice(0, 3)) {
    if (!a || typeof a !== "object") continue;
    const x = a as Record<string, unknown>;
    switch (x.type) {
      case "set_reminder":
        if (typeof x.time === "string" && /^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(x.time)) out.push({ type: "set_reminder", time: x.time });
        break;
      case "reminder_off":
        out.push({ type: "reminder_off" });
        break;
      case "rename_plan":
        if (typeof x.name === "string" && x.name.trim()) out.push({ type: "rename_plan", name: x.name.trim().slice(0, 28) });
        break;
      case "set_minutes": {
        const m = Number(x.minutes);
        if (m === 5 || m === 10 || m === 20) out.push({ type: "set_minutes", minutes: m });
        break;
      }
      case "edit_step":
        if (Number.isInteger(x.index) && Number(x.index) >= 0 && typeof x.text === "string" && x.text.trim()) out.push({ type: "edit_step", index: Number(x.index), text: x.text.trim().slice(0, 160) });
        break;
      case "remove_step":
        if (Number.isInteger(x.index) && Number(x.index) >= 0) out.push({ type: "remove_step", index: Number(x.index) });
        break;
      case "add_step":
        if (typeof x.text === "string" && x.text.trim()) {
          const minutes = Math.min(30, Math.max(1, Math.round(Number(x.minutes) || 3)));
          out.push({
            type: "add_step",
            text: x.text.trim().slice(0, 160),
            category: typeof x.category === "string" && CATS.includes(x.category) ? x.category : "habits",
            minutes,
            frequency: x.frequency === "weekly" ? "weekly" : "daily",
          });
        }
        break;
    }
  }
  return out;
}

/** Pulls an <actions>[...]</actions> block off the end of a reply. */
export function splitActions(reply: string): { text: string; actions: Action[] } {
  const m = reply.match(/<actions>([\s\S]*?)<\/actions>/i);
  if (!m) return { text: reply.trim(), actions: [] };
  let actions: Action[] = [];
  try { actions = sanitizeActions(JSON.parse(m[1])); } catch { /* ignore a broken block */ }
  return { text: reply.replace(m[0], "").trim(), actions };
}
