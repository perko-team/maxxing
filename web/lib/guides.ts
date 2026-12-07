import type { Step } from "./types";

export type Guide = { how: string; why: string; minutes: number };

const RULES: { match: RegExp; guide: Guide }[] = [
  { match: /sunscreen|spf|קרם הגנה|מסנן/i, guide: { how: "Use about two finger-lengths of SPF 30 or higher on face and neck. Apply it as the last step of the morning, 15 minutes before you go out. Add a little more to ears and the sides of the jaw.", why: "Sun is the biggest everyday cause of dull skin, dark spots and early lines.", minutes: 2 } },
  { match: /cleanse|wash your face|gel cleanser|moisturis|ניקוי|שטיפ|שטוף|לחות/i, guide: { how: "Wet your face with lukewarm water. Massage a coin-sized amount of cleanser for 30 seconds, rinse well and pat dry with a clean towel. Apply moisturiser while the skin is still slightly damp.", why: "A clean face and a protected barrier keep skin clear, calm and hydrated.", minutes: 3 } },
  { match: /water|drink|מים|שתי/i, guide: { how: "Put a glass of water next to your plate at each meal and finish it. Keep a bottle in sight during the day and sip when you look at it.", why: "Steady water intake helps skin hydration and how rested you look.", minutes: 1 } },
  { match: /bed|sleep|phone|שינה|לישון|טלפון|מיטה/i, guide: { how: "Pick a fixed time 30 minutes earlier than usual. Put the phone on a charger across the room, dim the lights and do something calm until you sleep.", why: "Sleep is the strongest lever for under-eye shadows, skin repair and mood.", minutes: 5 } },
  { match: /posture|chin|shoulder|יציבה|סנטר|כתפ/i, guide: { how: "Stand with your back to a wall, heels a few centimetres out. Draw the chin level, lengthen your neck and roll the shoulders back and down. Hold for 30 seconds, then repeat twice at your desk.", why: "Head and neck position changes how the jawline and face look in photos.", minutes: 2 } },
  { match: /scalp|massage|קרקפת|עיסוי/i, guide: { how: "With fingertips, not nails, make small circles over the whole scalp for two minutes. Use light pressure, moving from the front to the back.", why: "Massage helps circulation and loosens buildup on the scalp.", minutes: 2 } },
  { match: /cold|splash|eyes|קר|עיניים/i, guide: { how: "After waking, splash cool water on your closed eyes for 20 seconds. Pat dry gently, never rub.", why: "Cool water briefly reduces puffiness around the eyes.", minutes: 1 } },
  { match: /outfit|clothes|style|בגד|לבוש|סטייל/i, guide: { how: "Before bed choose tomorrow's outfit, including shoes. Check fit and colours against your skin tone and keep it simple.", why: "Planning ahead removes morning stress and keeps your style consistent.", minutes: 3 } },
  { match: /hair|condition|שיער|מרכך/i, guide: { how: "Wet hair thoroughly, shampoo the scalp only, rinse, then apply conditioner to the lengths and leave it for two minutes before rinsing with cooler water.", why: "Clean scalp and conditioned lengths keep hair looking healthy.", minutes: 8 } },
  { match: /exercise|walk|move|הליכה|תנועה|אימון|ספורט/i, guide: { how: "Do 20 to 30 minutes of walking or any movement you enjoy. Finish with a glass of water.", why: "Movement improves circulation, sleep and skin tone.", minutes: 20 } },
];

/** Plain-language explanation of a task: the model's own text when it gave one, else a built-in guide. */
export function guideFor(step: Step): Guide {
  const hit = RULES.find((r) => r.match.test(step.text));
  return {
    how: step.how || hit?.guide.how || "Do this at a steady pace and keep it short. Repeat it at the same time each day so it becomes a habit.",
    why: hit?.guide.why ?? "Small daily actions add up over 30 days.",
    minutes: step.minutes ?? hit?.guide.minutes ?? 3,
  };
}

/** One small tip a day, in a fixed order so it only changes at midnight. */
export const TIPS = [
  "Put moisturiser on while your skin is still slightly damp.",
  "Change your pillowcase every week or so.",
  "Lukewarm water is kinder to skin than hot.",
  "Keep your phone screen clean. It touches your face all day.",
  "Do not pick at spots. It leaves marks that last longer than the spot.",
  "Sunscreen goes on even on cloudy days.",
  "Eat something with protein at breakfast. It keeps energy steady.",
  "Look up from your screen for 20 seconds every 20 minutes.",
  "Pat your face dry. Rubbing irritates.",
  "A short walk in daylight helps you sleep better that night.",
];
