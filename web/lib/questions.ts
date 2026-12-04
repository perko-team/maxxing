export type Question = {
  id: string;
  title: string;
  hint?: string;
  multi?: boolean;
  /** true when the answer is for commitment or motivation, not for the model */
  effect?: boolean;
  options: string[];
};

export const QUESTIONS: Question[] = [
  { id: "age", title: "How old are you?", options: ["Under 16", "16 to 20", "21 to 29", "30 to 44", "45 or older"] },
  { id: "goals", title: "What do you want to improve?", hint: "Pick up to three", multi: true, options: ["Clearer skin", "Sharper jawline", "Healthier hair", "Look more rested", "Better style", "More confidence"] },
  { id: "why", title: "What would looking your best change for you?", effect: true, options: ["I would feel more confident", "Better first impressions", "Dating and friends", "Work and career", "Just for myself"] },
  { id: "skin", title: "What is your skin like?", options: ["Oily", "Dry", "A mix of both", "Normal", "Not sure"] },
  { id: "concerns", title: "Anything bothering you?", hint: "Pick all that apply", multi: true, options: ["Acne", "Dark circles", "Redness", "Dull skin", "Fine lines", "Shiny T-zone", "Nothing really"] },
  { id: "sleep", title: "How much do you sleep?", options: ["Under 5 hours", "5 to 6 hours", "7 to 8 hours", "9 hours or more"] },
  { id: "water", title: "How much water do you drink?", options: ["Under 1 litre", "1 to 2 litres", "More than 2 litres"] },
  { id: "sun", title: "How often do you wear sunscreen?", options: ["Never", "Sometimes", "Every day"] },
  { id: "routine", title: "What is your routine now?", options: ["None at all", "I just wash my face", "Cleanser and moisturiser", "A full routine"] },
  { id: "hair", title: "What is your hair like?", options: ["Short and straight", "Wavy", "Curly", "Long", "Thinning"] },
  { id: "move", title: "How often do you exercise?", options: ["Almost never", "1 or 2 times a week", "3 or more times a week"] },
  { id: "minutes", title: "How much time can you give each day?", options: ["5 minutes", "10 minutes", "20 minutes"] },
  { id: "block", title: "What usually stops you?", options: ["I forget", "No time", "I do not know what works", "I lose motivation"] },
  { id: "future", title: "In 30 days, what do you want to notice?", effect: true, options: ["Clearer, calmer skin", "People noticing the change", "Feeling good in photos", "A habit that sticks"] },
  { id: "commit", title: "Can you commit to 30 days, one small step at a time?", effect: true, options: ["Yes, I am in", "I will do my best"] },
];

export type Answers = Record<string, string | string[]>;
export type Profile = { answers: Answers; planName: string; createdAt: string };

export function minutesOf(a: Answers): number {
  const m = String(a.minutes ?? "10 minutes");
  return m.startsWith("5") ? 5 : m.startsWith("20") ? 20 : 10;
}

/** A short plan name suggestion built from the user's first goal. */
export function suggestNames(a: Answers): string[] {
  const goal = Array.isArray(a.goals) ? a.goals[0] : undefined;
  const byGoal: Record<string, string> = {
    "Clearer skin": "Clear Skin Reset",
    "Sharper jawline": "Jawline Month",
    "Healthier hair": "Hair Revival",
    "Look more rested": "Rested Face Plan",
    "Better style": "Style Upgrade",
    "More confidence": "Confidence Month",
  };
  return [goal ? byGoal[goal] : "My Glow Plan", "Day One", "30 Day Glow", "The New Me"];
}
