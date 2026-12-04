import type { Analysis } from "./types";

const ENDPOINT = "https://integrate.api.nvidia.com/v1/chat/completions";
// Comma-separated list, tried in order if a model is unavailable for your key.
const MODELS = (process.env.NVIDIA_MODEL || "meta/llama-3.2-11b-vision-instruct,google/gemma-3-12b-it,nvidia/nemotron-3.5-super-vl-120b-a12b")
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);

const PROMPT = `You are a kind, practical grooming and skincare coach. Look at the selfie and reply with JSON only, no prose, in exactly this shape:
{"usable":boolean,"reason":string,"overall_score":int 1-100,"perceived_age":int,"symmetry":int 1-100,"skin_health":int 1-100,"jawline":int 1-100,"grooming":int 1-100,"proportions":int 1-100,
"strengths":[{"name":string,"note":string}],"weaknesses":[{"name":string,"note":string}],
"routine":[{"category":"skin"|"hair"|"jawline"|"style"|"habits","text":string,"frequency":"daily"|"weekly"}]}
Rules: set usable=false with a short reason if there is not exactly one clear, well-lit face. These numbers are rough estimates, so stay moderate and never harsh. 2-4 strengths, 2-3 weaknesses framed as things to improve, 5-7 routine steps that are safe and small (sleep, sunscreen, cleansing, hair care, posture). No medical claims or diagnoses.`;

function clamp(n: unknown, lo: number, hi: number, fallback: number) {
  const v = typeof n === "number" ? n : Number(n);
  return Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : fallback;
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
  };
}

/** Demo result used when no API key is set, so the app still runs end to end. */
export function demoAnalysis(seed: number): Analysis {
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
    routine: [
      { category: "skin", text: "Wash your face gently morning and evening.", frequency: "daily" },
      { category: "skin", text: "Apply sunscreen before going out.", frequency: "daily" },
      { category: "habits", text: "Drink water through the day.", frequency: "daily" },
      { category: "habits", text: "Aim for 7 to 9 hours of sleep.", frequency: "daily" },
      { category: "jawline", text: "Check your posture: chin level, shoulders back.", frequency: "daily" },
      { category: "hair", text: "Wash and condition your hair.", frequency: "weekly" },
    ],
    demo: true,
  };
}

export async function analyseImage(dataUrl: string, seed: number): Promise<Analysis> {
  const key = process.env.NVIDIA_API_KEY;
  if (!key) return demoAnalysis(seed);

  let res: Response | undefined;
  for (const model of MODELS) {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 900,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: PROMPT },
              { type: "image_url", image_url: { url: dataUrl } },
            ],
          },
        ],
      }),
      signal: AbortSignal.timeout(60_000),
    });
    if (res.ok) break;
    if (res.status === 401 || res.status === 403) throw new Error("API key rejected (check NVIDIA_API_KEY)");
    console.error(`model ${model} failed with ${res.status}`);
  }
  if (!res || !res.ok) throw new Error(`No model worked (last status ${res?.status}). Run: npm run check-key`);
  const body = await res.json();
  const text: string = body?.choices?.[0]?.message?.content ?? "";
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("The model did not return JSON");
  return normalise(JSON.parse(match[0]));
}
