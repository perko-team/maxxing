import type { Analysis, Metric } from "./types";
import { minutesOf, type Answers } from "./questions";

export const ENDPOINT = "https://integrate.api.nvidia.com/v1/chat/completions";
// Comma-separated list, tried in order if a model is unavailable for your key.
export const MODELS = (process.env.NVIDIA_MODEL || "google/gemma-3-12b-it,nvidia/nemotron-3.5-super-vl-120b-a12b")
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);

function promptFor(answers?: Answers, planName?: string, lang?: string) {
  const ctx = answers ? `\nThe person told us about themselves (use it to personalise the routine, never to change the scores): ${JSON.stringify(answers)}. Their plan is called "${planName ?? "My plan"}". Write routine steps that fit ${minutesOf(answers)} minutes a day in total.` : "";
  const hebrew = lang === "he" ? "\nLanguage: write every free-text field (reason, metric notes, strength and weakness names and notes, routine text and how) in natural, simple, everyday Hebrew. Keep the JSON keys and the fixed values (category, frequency, metric keys and labels) in English. Use the plain hyphen (-) as a dash." : "";
  return PROMPT + ctx + hebrew;
}

const PROMPT = `You are a kind, practical grooming and skincare coach. Look at the selfie and reply with JSON only, no prose, in exactly this shape:
{"usable":boolean,"reason":string,"overall_score":int 1-100,"perceived_age":int,"symmetry":int 1-100,"skin_health":int 1-100,"jawline":int 1-100,"grooming":int 1-100,"proportions":int 1-100,
"overall_potential":int 1-100,"metrics":[{"key":string,"label":string,"current":int 1-100,"potential":int 1-100,"note":string}],"strengths":[{"name":string,"note":string}],"weaknesses":[{"name":string,"note":string}],
"routine":[{"category":"skin"|"hair"|"jawline"|"style"|"habits","text":string,"how":string,"minutes":int,"frequency":"daily"|"weekly"}]}
Metrics: give exactly these ten, in this order, with these keys: clarity (Skin clarity), texture (Skin texture), hydration (Hydration), undereye (Under-eye area), symmetry (Symmetry), jawline (Jawline), harmony (Facial harmony), eyes (Eyes), hair (Hair), grooming (Grooming). current is where they are now. potential is what this person could realistically reach in 30 days of the routine, always at least current. Habits can move skin, hydration, under-eye, hair and grooming by up to about 15 points; structural ones (symmetry, jawline, harmony, eyes) move 0 to 5. note is one short plain sentence. overall_potential is at least overall_score. Rules: set usable=false with a short reason if there is not exactly one clear, well-lit face. These numbers are rough estimates, so stay moderate and never harsh. 2-4 strengths, 2-3 weaknesses framed as things to improve, 5-7 routine steps that are safe and small; for each, text is one short instruction, how is 2 or 3 short sentences saying exactly what to do (amounts, order, timing), minutes is how long it takes (1-10) (sleep, sunscreen, cleansing, hair care, posture). No medical claims or diagnoses.`;

function clamp(n: unknown, lo: number, hi: number, fallback: number) {
  const v = typeof n === "number" ? n : Number(n);
  return Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : fallback;
}

const METRIC_KEYS: [string, string, number][] = [
  ["clarity", "Skin clarity", 15], ["texture", "Skin texture", 12], ["hydration", "Hydration", 15], ["undereye", "Under-eye area", 12], ["symmetry", "Symmetry", 3],
  ["jawline", "Jawline", 6], ["harmony", "Facial harmony", 4], ["eyes", "Eyes", 4], ["hair", "Hair", 12], ["grooming", "Grooming", 15],
];

function metricsFrom(raw: unknown, base: { overall: number; symmetry: number; skin: number; jaw: number; groom: number; harm: number }): Metric[] {
  const given = Array.isArray(raw) ? (raw as Record<string, unknown>[]) : [];
  const fallback: Record<string, number> = { clarity: base.skin, texture: base.skin - 3, hydration: base.skin - 2, undereye: base.overall - 4, symmetry: base.symmetry, jawline: base.jaw, harmony: base.harm, eyes: base.overall + 2, hair: base.overall - 2, grooming: base.groom };
  return METRIC_KEYS.map(([key, label, gain]) => {
    const g = given.find((m) => m.key === key);
    const current = clamp(g?.current, 1, 100, Math.min(100, Math.max(1, Math.round(fallback[key]))));
    const potential = Math.max(current, clamp(g?.potential, 1, 100, Math.min(100, current + Math.round(gain * 0.7))));
    return { key, label, current, potential: Math.min(potential, 100, current + gain + 4), note: g?.note ? String(g.note).slice(0, 120) : undefined };
  });
}

function normalise(raw: Record<string, unknown>): Analysis {
  const list = (v: unknown) =>
    Array.isArray(v)
      ? v.slice(0, 6).map((x) => ({
          name: String((x as { name?: unknown }).name ?? "").slice(0, 60),
          note: String((x as { note?: unknown }).note ?? "").slice(0, 200),
        }))
      : [];
  const steps = Array.isArray(raw.routine)
    ? raw.routine.slice(0, 8).map((s) => ({
        category: String((s as { category?: unknown }).category ?? "habits").slice(0, 20),
        text: String((s as { text?: unknown }).text ?? "").slice(0, 160),
        how: (s as { how?: unknown }).how ? String((s as { how?: unknown }).how).slice(0, 500) : undefined,
        minutes: clamp((s as { minutes?: unknown }).minutes, 1, 30, 3),
        frequency: (s as { frequency?: unknown }).frequency === "weekly" ? ("weekly" as const) : ("daily" as const),
      }))
    : [];
  return {
    usable: raw.usable !== false,
    reason: raw.reason ? String(raw.reason).slice(0, 200) : undefined,
    overall_score: clamp(raw.overall_score, 1, 100, 60),
    perceived_age: clamp(raw.perceived_age, 5, 100, 25),
    symmetry: clamp(raw.symmetry, 1, 100, 60),
    skin_health: clamp(raw.skin_health, 1, 100, 60),
    jawline: clamp(raw.jawline, 1, 100, 60),
    grooming: clamp(raw.grooming, 1, 100, 60),
    proportions: clamp(raw.proportions, 1, 100, 60),
    strengths: list(raw.strengths),
    weaknesses: list(raw.weaknesses),
    routine: steps,
    ...(() => {
      const overall = clamp(raw.overall_score, 1, 100, 60);
      const metrics = metricsFrom(raw.metrics, { overall, symmetry: clamp(raw.symmetry, 1, 100, 60), skin: clamp(raw.skin_health, 1, 100, 60), jaw: clamp(raw.jawline, 1, 100, 60), groom: clamp(raw.grooming, 1, 100, 60), harm: clamp(raw.proportions, 1, 100, 60) });
      const avgGain = metrics.reduce((s, m) => s + (m.potential - m.current), 0) / metrics.length;
      return { metrics, overall_potential: Math.max(overall, clamp(raw.overall_potential, 1, 100, Math.round(overall + avgGain))) };
    })(),
  };
}

function demoRoutine(a?: Answers): Analysis["routine"] {
  const goals = Array.isArray(a?.goals) ? (a!.goals as string[]) : [];
  const steps: Analysis["routine"] = [];
  const skin = String(a?.skin ?? "");
  steps.push({ category: "skin", text: skin === "Dry" ? "Cleanse gently, then apply a rich moisturiser." : skin === "Oily" ? "Wash with a gel cleanser, then a light oil-free moisturiser." : "Wash your face gently morning and evening.", frequency: "daily" });
  if (a?.sun !== "Every day") steps.push({ category: "skin", text: "Apply sunscreen before going out.", frequency: "daily" });
  if (a?.water !== "More than 2 litres") steps.push({ category: "habits", text: "Drink a glass of water with each meal.", frequency: "daily" });
  if (a?.sleep === "Under 5 hours" || a?.sleep === "5 to 6 hours") steps.push({ category: "habits", text: "Go to bed 30 minutes earlier tonight.", frequency: "daily" });
  if (goals.includes("Sharper jawline")) steps.push({ category: "jawline", text: "Check your posture: chin level, shoulders back.", frequency: "daily" });
  if (goals.includes("Healthier hair") || a?.hair === "Thinning") steps.push({ category: "hair", text: "Massage your scalp for two minutes.", frequency: "daily" });
  if (goals.includes("Look more rested")) steps.push({ category: "skin", text: "Cold splash on your eyes after waking.", frequency: "daily" });
  if (goals.includes("Better style")) steps.push({ category: "style", text: "Lay out tomorrow's outfit tonight.", frequency: "daily" });
  steps.push({ category: "habits", text: "Aim for 7 to 9 hours of sleep.", frequency: "daily" });
  steps.push({ category: "hair", text: "Wash and condition your hair.", frequency: "weekly" });
  const m = a ? minutesOf(a) : 10;
  const count = m === 5 ? 3 : m === 20 ? 6 : 5;
  const daily = steps.filter((s) => s.frequency === "daily").slice(0, count);
  return [...daily, ...steps.filter((s) => s.frequency === "weekly")];
}

/** Demo result used when no API key is set, so the app still runs end to end. */
export function demoAnalysis(seed: number, answers?: Answers): Analysis {
  const r = (a: number, b: number, k: number) => a + ((seed >> k) % (b - a + 1));
  return {
    usable: true,
    overall_score: r(58, 82, 1),
    perceived_age: r(18, 32, 3),
    symmetry: r(60, 88, 5),
    skin_health: r(55, 85, 7),
    jawline: r(52, 88, 9),
    grooming: r(50, 90, 11),
    proportions: r(58, 86, 13),
    strengths: [
      { name: "Eye area", note: "Sample text: this is a demo result, not a real analysis." },
      { name: "Face balance", note: "Sample text: add an NVIDIA_API_KEY for a real analysis." },
    ],
    weaknesses: [{ name: "Skin routine", note: "Sample text: consistency matters more than products." }],
    routine: demoRoutine(answers),
    ...(() => {
      const overall = r(58, 82, 1);
      const metrics = metricsFrom(undefined, { overall, symmetry: r(60, 88, 5), skin: r(55, 85, 7), jaw: r(52, 88, 9), groom: r(50, 90, 11), harm: r(58, 86, 13) });
      const avgGain = metrics.reduce((s, m) => s + (m.potential - m.current), 0) / metrics.length;
      return { metrics, overall_potential: Math.min(100, Math.round(overall + avgGain)) };
    })(),
    demo: true,
  };
}

function extractJson(text: string): Record<string, unknown> | null {
  const clean = text.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/```(?:json)?/g, "");
  // Take the outermost braces, then fall back to progressively earlier closing braces.
  const start = clean.indexOf("{");
  if (start < 0) return null;
  for (let end = clean.lastIndexOf("}"); end > start; end = clean.lastIndexOf("}", end - 1)) {
    try { return JSON.parse(clean.slice(start, end + 1)); } catch { /* try a shorter slice */ }
  }
  return null;
}

export async function analyseImage(dataUrl: string, seed: number, answers?: Answers, planName?: string, lang?: string): Promise<Analysis> {
  const key = process.env.NVIDIA_API_KEY;
  if (!key) return demoAnalysis(seed, answers);

  let lastError = "no model tried";
  for (const model of MODELS) {
    let res: Response;
    try {
      res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          // Reasoning models spend tokens thinking before the answer, and the answer itself is long.
          max_tokens: 8000,
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: promptFor(answers, planName, lang) },
                { type: "image_url", image_url: { url: dataUrl } },
              ],
            },
          ],
        }),
        signal: AbortSignal.timeout(110_000),
      });
    } catch (e) {
      lastError = `${model}: ${e instanceof Error ? e.name : "network error"}`;
      console.error(lastError);
      continue;
    }
    if (res.status === 401 || res.status === 403) throw new Error("API key rejected (check NVIDIA_API_KEY)");
    if (!res.ok) {
      lastError = `${model}: HTTP ${res.status}`;
      console.error(lastError);
      continue;
    }
    const body = await res.json();
    const msg = body?.choices?.[0]?.message ?? {};
    const finish = body?.choices?.[0]?.finish_reason;
    const text: string = [msg.content, msg.reasoning_content, msg.reasoning].filter((t) => typeof t === "string" && t).join("\n");
    const raw = extractJson(String(msg.content ?? "")) ?? extractJson(text);
    if (!raw) {
      lastError = `${model}: no JSON in reply (finish_reason ${finish}, ${text.length} chars)`;
      console.error(lastError);
      continue;
    }
    return normalise(raw);
  }
  throw new Error(`No model gave a usable answer. Last: ${lastError}`);
}
