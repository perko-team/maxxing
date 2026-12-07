import { ENDPOINT, MODELS } from "./ai";

export type ChatMsg = { role: "user" | "assistant"; content: string };

const SYSTEM = `You are the Glow Lab coach: a warm, practical guide for skin, hair, grooming, sleep, water and small daily habits.
Rules:
- Answer in 2 to 5 short sentences, plain English, no markdown headings, no long lists (a short list of up to 4 items is fine).
- Use the person's own data below when it helps (their scores, weak spots, routine, answers). Say what to do, in what order, and for how long.
- The scores are rough AI estimates, never a verdict on the person. Never be harsh, never shame, never push extreme or obsessive habits.
- You are not a doctor. For pain, bleeding, sudden changes, signs of infection or anything persistent, suggest seeing a dermatologist or doctor.
- Stay on topic (looks, skin, hair, grooming, habits, products). If asked about something else, politely steer back in one sentence.
- Language: reply in the language of the person's last message. If they write Hebrew, answer in natural, simple, everyday Hebrew (not a word-for-word translation), keep ingredient and product names in their usual form, and use only the plain hyphen (-) as a dash. If they write English, answer in English.
- Do not invent product brands or medical claims. Suggest ingredient types (for example "a gentle cleanser", "SPF 30 or higher") instead.`;

function demoReply(last: string): string {
  const t = last.toLowerCase();
  if (/[\u0590-\u05FF]/.test(last)) {
    return "הכי חשוב להתחיל בקטן: ניקוי עדין בבוקר ובערב, קרם לחות ומסנן קרינה כל בוקר. תן לזה שבועיים לפני שמסיקים מסקנות. (תשובת דמו: חסר NVIDIA_API_KEY בשרת לתשובות אמיתיות.)";
  }
  const tail = " (Demo reply: add an NVIDIA_API_KEY on the server for real answers.)";
  if (/skin|dull|dry|oily|acne|pimple|breakout/.test(t)) return "Keep it simple: a gentle cleanser morning and evening, a light moisturiser, and sunscreen every morning. Give it two weeks before judging, and add only one new product at a time." + tail;
  if (/sleep|tired|dark circle|under.?eye/.test(t)) return "Aim for the same bedtime every night and keep the phone out of bed. Cold water on the eyes in the morning helps puffiness, and sleep does most of the work for dark circles." + tail;
  if (/hair|scalp/.test(t)) return "Wash with a gentle shampoo two or three times a week, massage the scalp for a minute, and keep heat styling low. Check what your scalp feels like first, oily or dry changes the plan." + tail;
  return "Start with today's checklist, one step at a time. Tell me which step feels hardest and I will help you make it smaller." + tail;
}

export async function askCoach(messages: ChatMsg[], context: string): Promise<string> {
  const key = process.env.NVIDIA_API_KEY;
  const last = messages[messages.length - 1]?.content ?? "";
  if (!key) return demoReply(last);

  let lastError = "no model tried";
  for (const model of MODELS) {
    let res: Response;
    try {
      res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          temperature: 0.5,
          max_tokens: 2500,
          messages: [{ role: "system", content: `${SYSTEM}\n\nAbout this person:\n${context}` }, ...messages],
        }),
        signal: AbortSignal.timeout(50_000),
      });
    } catch (e) {
      lastError = `${model}: ${e instanceof Error ? e.name : "network error"}`;
      continue;
    }
    if (res.status === 401 || res.status === 403) throw new Error("API key rejected (check NVIDIA_API_KEY)");
    if (!res.ok) {
      lastError = `${model}: HTTP ${res.status}`;
      continue;
    }
    const body = await res.json();
    const raw = body?.choices?.[0]?.message?.content;
    const text = typeof raw === "string" ? raw.replace(/<think>[\s\S]*?<\/think>/g, "").trim() : "";
    if (text) return text.slice(0, 1500);
    lastError = `${model}: empty reply`;
  }
  throw new Error(`No model gave an answer. Last: ${lastError}`);
}
