export type Question = {
  id: string;
  title: string;
  hint?: string;
  multi?: boolean;
  /** slider: 1 to 10 scale. hold: press and hold to commit. Default is a list of options. */
  kind?: "slider" | "hold";
  /** true when the answer is for commitment or motivation, not for the model */
  effect?: boolean;
  options: string[];
};

export const QUESTIONS: Question[] = [
  { id: "age", title: "How old are you?", options: ["Under 16", "16 to 20", "21 to 29", "30 to 44", "45 or older"] },
  { id: "gender", title: "How do you describe yourself?", hint: "Helps tune hair and grooming tips", options: ["Male", "Female", "Non-binary", "Prefer not to say"] },
  { id: "mirror", title: "How do you feel when you look in the mirror?", effect: true, options: ["Mostly happy", "Mixed feelings", "I avoid it", "I notice every flaw"] },
  { id: "confidence", title: "How confident do you feel about your looks today?", hint: "1 is not at all, 10 is completely", kind: "slider", effect: true, options: [] },
  { id: "goals", title: "What do you want to improve?", hint: "Pick up to three", multi: true, options: ["Clearer skin", "Sharper jawline", "Healthier hair", "Look more rested", "Better style", "More confidence"] },
  { id: "why", title: "What would looking your best change for you?", effect: true, options: ["I would feel more confident", "Better first impressions", "Dating and friends", "Work and career", "Just for myself"] },
  { id: "skin", title: "What is your skin like?", options: ["Oily", "Dry", "A mix of both", "Normal", "Not sure"] },
  { id: "reaction", title: "How does your skin react to new products?", options: ["Stings or turns red", "Breaks out", "Usually fine", "I rarely try any"] },
  { id: "breakouts", title: "How often do you break out?", options: ["Never", "Once in a while", "Every month", "Almost always"] },
  { id: "tone", title: "What is your skin tone?", hint: "Helps with sun and colour advice", options: ["Very fair", "Fair", "Medium", "Olive or tan", "Deep"] },
  { id: "concerns", title: "Anything bothering you?", hint: "Pick all that apply", multi: true, options: ["Acne", "Dark circles", "Redness", "Dull skin", "Fine lines", "Shiny T-zone", "Nothing really"] },
  { id: "pores", title: "How do your pores look?", options: ["Barely visible", "Visible on the nose", "Visible on cheeks too", "Not sure"] },
  { id: "shave", title: "Do you shave or have facial hair?", options: ["Clean shaven", "Stubble", "Beard", "Not applicable"] },
  { id: "sleep", title: "How much do you sleep?", options: ["Under 5 hours", "5 to 6 hours", "7 to 8 hours", "9 hours or more"] },
  { id: "bed", title: "When do you usually go to sleep?", options: ["Before 11pm", "11pm to 1am", "After 1am", "It changes a lot"] },
  { id: "screen", title: "Do you use your phone in bed?", options: ["Never", "Sometimes", "Every night"] },
  { id: "stress", title: "How stressed do you feel lately?", options: ["Hardly at all", "A little", "Quite a lot", "Overwhelmed"] },
  { id: "water", title: "How much water do you drink?", options: ["Under 1 litre", "1 to 2 litres", "More than 2 litres"] },
  { id: "sugar", title: "How often do you eat sweets or fast food?", options: ["Rarely", "A few times a week", "Almost daily"] },
  { id: "veg", title: "How many portions of fruit and vegetables a day?", options: ["0 to 1", "2 to 3", "4 or more"] },
  { id: "smoke", title: "Do you smoke or vape?", options: ["No", "Sometimes", "Yes, regularly"] },
  { id: "sun", title: "How often do you wear sunscreen?", options: ["Never", "Sometimes", "Every day"] },
  { id: "routine", title: "What is your routine now?", options: ["None at all", "I just wash my face", "Cleanser and moisturiser", "A full routine"] },
  { id: "hair", title: "What is your hair like?", options: ["Short and straight", "Wavy", "Curly", "Long", "Thinning"] },
  { id: "wash", title: "How often do you wash your hair?", options: ["Every day", "Every 2 or 3 days", "Once a week"] },
  { id: "scalp", title: "How does your scalp feel?", options: ["Normal", "Oily", "Dry or flaky", "Itchy"] },
  { id: "move", title: "How often do you exercise?", options: ["Almost never", "1 or 2 times a week", "3 or more times a week"] },
  { id: "posture", title: "How is your posture?", hint: "Hours at a desk or phone", options: ["Good", "I slouch sometimes", "I slouch most of the day"] },
  { id: "chew", title: "Do you chew on both sides and keep your mouth closed?", options: ["Yes", "Mostly one side", "I breathe through my mouth", "Not sure"] },
  { id: "minutes", title: "How much time can you give each day?", options: ["5 minutes", "10 minutes", "20 minutes"] },
  { id: "time", title: "When is the best time for your routine?", options: ["Morning", "Evening", "Both", "Whenever I can"] },
  { id: "budget", title: "What is your budget for products?", options: ["Almost nothing", "A little each month", "Whatever works"] },
  { id: "style", title: "How do you feel about your style?", options: ["I love it", "It is okay", "I have no idea what suits me"] },
  { id: "block", title: "What usually stops you?", options: ["I forget", "No time", "I do not know what works", "I lose motivation"] },
  { id: "tried", title: "Have you tried a routine before?", options: ["Never", "Yes, and I quit", "Yes, and it helped", "Yes, but nothing worked"] },
  { id: "remind", title: "How do you want to be reminded?", effect: true, options: ["Once a day", "Morning and evening", "No reminders"] },
  { id: "future", title: "In 30 days, what do you want to notice?", effect: true, options: ["Clearer, calmer skin", "People noticing the change", "Feeling good in photos", "A habit that sticks"] },
  { id: "commit", title: "Ready to give 30 days one small step at a time?", hint: "Press and hold the button to commit", kind: "hold", effect: true, options: [] },
];

type T = (text: string, params?: Record<string, string | number>) => string;
export type Answers = Record<string, string | string[]>;
export type Profile = { answers: Answers; planName: string; createdAt: string };

export function minutesOf(a: Answers): number {
  const m = String(a.minutes ?? "10 minutes");
  return m.startsWith("5") ? 5 : m.startsWith("20") ? 20 : 10;
}

/** A short plan name suggestion built from the user's first goal. */
export function suggestNames(a: Answers, t: T = (x) => x): string[] {
  const goal = Array.isArray(a.goals) ? a.goals[0] : undefined;
  const byGoal: Record<string, string> = {
    "Clearer skin": "Clear Skin Reset",
    "Sharper jawline": "Jawline Month",
    "Healthier hair": "Hair Revival",
    "Look more rested": "Rested Face Plan",
    "Better style": "Style Upgrade",
    "More confidence": "Confidence Month",
  };
  return [goal ? byGoal[goal] : "My Glow Plan", "Day One", "30 Day Glow", "The New Me"].map((n) => t(n));
}

/** A short card shown between questions. Facts name their source. Personal lines come only from the person's own answers. */
export type Fact = {
  after: string;
  stat: string;
  body: string;
  source: string;
  personal?: (a: Answers, t: T) => string | undefined;
};

const g = (a: Answers, k: string) => String(a[k] ?? "");

export const FACTS: Fact[] = [
  {
    after: "confidence",
    stat: "66 days",
    body: "In a study of habit formation, the typical time for a new habit to feel automatic was 66 days. Missing a single day did not meaningfully slow it down.",
    source: "Lally and colleagues, European Journal of Social Psychology, 2009",
    personal: (a, t) => (a.confidence ? t("You said {n} out of 10 today. Keep that number in mind for day 30.", { n: String(a.confidence) }) : undefined),
  },
  {
    after: "stress",
    stat: "7 to 9 hours",
    body: "Adults are generally advised to sleep 7 to 9 hours. In a small study, people looked less healthy and less attractive to observers after a night of restricted sleep.",
    source: "Axelsson and colleagues, BMJ, 2010 (23 participants)",
    personal: (a, t) => {
      const s = g(a, "sleep");
      return s === "Under 5 hours" || s === "5 to 6 hours" ? t("You sleep less than that, so sleep is likely your biggest lever.") : s ? t("Your sleep is already in a good range. We will protect it.") : undefined;
    },
  },
  {
    after: "sun",
    stat: "24% less",
    body: "In a trial of about 900 adults followed for four and a half years, people who used sunscreen daily showed 24% less increase in skin aging than those who used it when they chose.",
    source: "Hughes and colleagues, Annals of Internal Medicine, 2013",
    personal: (a, t) => (g(a, "sun") === "Every day" ? t("You already wear it every day. That is the best habit on the list.") : g(a, "sun") ? t("Daily sunscreen will be one of your first steps.") : undefined),
  },
  {
    after: "block",
    stat: "Plan the when",
    body: "A review of 94 studies found that deciding in advance when and where you will do a habit makes people clearly more likely to follow through.",
    source: "Gollwitzer and Sheeran, Advances in Experimental Social Psychology, 2006",
    personal: (a, t) => {
      const b = g(a, "block");
      if (!b) return undefined;
      const shown = t(b);
      return t("You said your main obstacle is: {x}. Your plan is built around it.", { x: shown === b ? b.toLowerCase() : shown });
    },
  },
  {
    after: "tried",
    stat: "Your answers",
    body: "Here is what your answers already show. Nothing here is a score, it only shapes the plan.",
    source: "Based only on what you told us",
    personal: (a, t) => {
      const good = [g(a, "sleep") === "7 to 8 hours" || g(a, "sleep") === "9 hours or more", g(a, "water") === "More than 2 litres", g(a, "sun") === "Every day", g(a, "move") === "3 or more times a week"].filter(Boolean).length;
      return t("{n} of 4 key habits (sleep, water, sunscreen, exercise) are already in good shape. The other {m} are where your plan will focus.", { n: good, m: 4 - good });
    },
  },
];
