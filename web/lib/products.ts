import type { Answers } from "./questions";
import type { Step } from "./types";

export type Product = {
  id: string;
  art: "cleanser" | "moisturiser" | "sunscreen" | "bottle" | "shampoo" | "brush" | "alarm";
  name: string;
  need: "Essential" | "Optional";
  cost: "Low" | "Medium";
  what: string;
  why: string;
  choose: string;
  saveTip: string;
};

const has = (steps: Step[], re: RegExp) => steps.some((s) => re.test(s.text));

/** Generic product types, never brands. Chosen from the routine and the quiz answers. */
export function productsFor(steps: Step[], a: Answers): Product[] {
  const skin = String(a.skin ?? "");
  const list: Product[] = [];

  list.push({
    id: "cleanser",
    art: "cleanser",
    name: "Gentle cleanser",
    need: "Essential",
    cost: "Low",
    what: "A face wash that removes oil, sweat and sunscreen without leaving the skin tight.",
    why: "Clean skin is the base of every other step. A harsh wash dries the skin and makes it react.",
    choose:
      skin === "Oily" ? "A light gel or foaming cleanser. Look for 'fragrance free' on the label."
      : skin === "Dry" ? "A cream or milk cleanser that does not foam much. Fragrance free."
      : "A mild gel or cream cleanser. Fragrance free is the safe choice.",
    saveTip: "Pharmacy own-brand cleansers work just as well as expensive ones.",
  });
  list.push({
    id: "moisturiser",
    art: "moisturiser",
    name: "Moisturiser",
    need: "Essential",
    cost: "Low",
    what: "A cream or lotion that holds water in the skin and protects its outer layer.",
    why: "Dry skin looks dull and rough. A steady moisturiser makes tone and texture look smoother.",
    choose: skin === "Oily" ? "A light, oil-free lotion or gel-cream." : skin === "Dry" ? "A richer cream with ceramides or glycerin." : "A medium-weight cream. Choose one you enjoy using daily.",
    saveTip: "A plain, simple cream in a big tub is fine. You do not need serums.",
  });
  if (a.sun !== "Every day" || has(steps, /sunscreen|spf|קרם הגנה|מסנן/i)) {
    list.push({
      id: "sunscreen",
      art: "sunscreen",
      name: "Sunscreen SPF 30 or higher",
      need: "Essential",
      cost: "Medium",
      what: "A daily face sunscreen, ideally 'broad spectrum', which covers UVA and UVB.",
      why: "Sun causes most visible skin aging and dark spots. It is the one product with the strongest evidence.",
      choose: "Pick a texture you do not mind wearing every day. Fluid or gel types feel lightest. Use about two finger-lengths for face and neck.",
      saveTip: "Buy the one you will actually use. Daily use beats a perfect formula.",
    });
  }
  if (has(steps, /water|drink|מים|שתי/i) || a.water === "Under 1 litre") {
    list.push({
      id: "bottle",
      art: "bottle",
      name: "Water bottle",
      need: "Optional",
      cost: "Low",
      what: "A bottle you keep in sight, around one litre.",
      why: "It turns 'drink more water' into something you see and can finish. Easier than counting glasses.",
      choose: "One litre with a wide mouth so it is easy to clean and refill.",
      saveTip: "Any clean bottle you already own works.",
    });
  }
  if (has(steps, /hair|scalp|condition|שיער|קרקפת|מרכך/i) || a.hair === "Thinning") {
    list.push({
      id: "shampoo",
      art: "shampoo",
      name: "Shampoo and conditioner",
      need: "Essential",
      cost: "Low",
      what: "A mild shampoo for the scalp and a conditioner for the lengths.",
      why: "A clean scalp and soft hair look healthier and make the shape of a haircut show.",
      choose: a.scalp === "Dry or flaky" || a.scalp === "Itchy" ? "A gentle, fragrance free shampoo. If flakes stay, try one for dandruff." : a.scalp === "Oily" ? "A clarifying or lightweight shampoo. Use conditioner only on the lengths." : "A mild everyday shampoo plus a basic conditioner.",
      saveTip: "A basic supermarket shampoo is enough if your scalp is comfortable.",
    });
  }
  if (has(steps, /scalp|massage|קרקפת|עיסוי/i)) {
    list.push({
      id: "brush",
      art: "brush",
      name: "Scalp massager",
      need: "Optional",
      cost: "Low",
      what: "A soft silicone brush you use in the shower.",
      why: "It helps loosen buildup and makes the two minute scalp massage easier.",
      choose: "Soft silicone teeth with a comfortable grip.",
      saveTip: "Your fingertips do the same job for free.",
    });
  }
  if (has(steps, /bed|sleep|phone|שינה|לישון|טלפון|מיטה/i) || a.screen === "Every night" || a.bed === "After 1am") {
    list.push({
      id: "alarm",
      art: "alarm",
      name: "Simple alarm clock",
      need: "Optional",
      cost: "Low",
      what: "A cheap alarm clock or a charger placed away from the bed.",
      why: "It lets you keep the phone out of the bedroom. Better sleep shows up first around the eyes.",
      choose: "Any alarm with a soft sound and a dim display.",
      saveTip: "Use an old phone as the alarm and leave your main one in another room.",
    });
  }
  return list;
}

/** Real products as examples. Photos are from Open Beauty Facts (CC BY-SA), stored in /public/products. Not endorsements. */
export type Example = { code: string; brand: string; name: string; fits?: string[] };

export const EXAMPLES: Partial<Record<Product["art"], Example[]>> = {
  cleanser: [
    { code: "3606000537750", brand: "CeraVe", name: "Foaming Facial Cleanser", fits: ["Oily", "A mix of both", "Normal"] },
    { code: "3337875597180", brand: "CeraVe", name: "Hydrating Cleanser", fits: ["Dry"] },
    { code: "3574661288345", brand: "Neutrogena", name: "Hydro Boost Cleanser Water Gel" },
  ],
  moisturiser: [
    { code: "3337875597210", brand: "CeraVe", name: "Moisturising Lotion", fits: ["Dry", "Normal", "A mix of both"] },
    { code: "0070501289136", brand: "Neutrogena", name: "Hydro Boost Water Gel", fits: ["Oily"] },
  ],
  sunscreen: [
    { code: "3574661875262", brand: "Neutrogena", name: "Ultra Sheer Fluid SPF 50+", fits: ["Normal", "A mix of both", "Dry"] },
    { code: "4005900140906", brand: "Eucerin", name: "Oil Control Sun Gel-Cream SPF 50+", fits: ["Oily"] },
    { code: "3337875491822", brand: "La Roche-Posay", name: "Anthelios XL" },
  ],
  shampoo: [
    { code: "8001090047014", brand: "Head & Shoulders", name: "Classic Clean", fits: ["Oily", "Dry or flaky", "Itchy"] },
    { code: "4084500943827", brand: "Pantene", name: "Pro-V Smooth & Silky", fits: ["Normal"] },
  ],
};

/** The example that suits the person's skin or scalp comes first. */
export function examplesFor(art: Product["art"], a: Answers): Example[] {
  const list = EXAMPLES[art] ?? [];
  const key = String(art === "shampoo" ? a.scalp ?? "" : a.skin ?? "");
  return [...list].sort((x, y) => Number(!!y.fits?.includes(key)) - Number(!!x.fits?.includes(key)));
}
