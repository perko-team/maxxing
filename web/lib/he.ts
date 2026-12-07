// Hebrew dictionary. The key is the exact English text used in the app.
// Hebrew style: simple everyday wording, gender-neutral where possible, plain hyphen (-) only.
import { HE_A } from "./he-a";
import { HE_B } from "./he-b";
import { HE_C } from "./he-c";
import { HE_D } from "./he-d";

export const HE: Record<string, string> = { ...HE_A, ...HE_B, ...HE_C, ...HE_D };
