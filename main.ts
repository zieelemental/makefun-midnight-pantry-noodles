// Midnight Pantry Rescue Recipe Card — make.fun entry.
// One structured card (825 chars, cap 1000): cupboard staples only,
// exact ratios up front, numbered method, one rescue tip at the end.
// Node stdlib only, no network, deterministic.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const CARD = `MIDNIGHT PEANUT-CHILI NOODLES (serves 1, 10 min)
From the cupboard: 85g instant noodles (1 pack), 2 tbsp peanut butter, 1 tbsp soy sauce, 2 tsp chili crisp or hot sauce, 1 tsp sugar, 2 tsp rice vinegar or lemon juice, 1/2 tsp garlic powder, 80g frozen peas, 1 egg, 60ml hot noodle water.
1. Boil noodles + peas 3 min; add egg for the last 2 min. Save 60ml cooking water, then drain.
2. In your bowl whisk peanut butter, soy, chili, sugar, vinegar, garlic and hot water until glossy, like thin cream. Ratio to remember: 2:1:1 peanut:soy:acid-sweet.
3. Toss noodles and peas through the sauce 30 seconds until every strand shines. Peel and halve the jammy egg on top; extra chili crisp if brave.
Pro tip: sauce too thick? Add hot water 1 tbsp at a time. Too salty? A pinch more sugar and acid fixes it faster than more noodles.`;

// --- Self-checks: the card must stay a complete, scannable recipe ---
// Length guard: brief allows 600-950 chars; under 600 reads as a stub
// (missing quantities or method), over 950 breaks the one-card format.
function checkCard(card: string): void {
  const chars = [...card].length; // code points, not UTF-8 bytes
  if (chars < 600 || chars > 950) {
    throw new Error(`card length ${chars} outside 600-950 chars`);
  }
  const lines = card.split("\n");
  // Exactly six lines: a stray blank line or wrapped step would break
  // the one-card scan (and shift every index checked below), while a
  // missing line means a whole section was dropped in an edit.
  if (lines.length !== 6 || lines.some((line) => line.trim() === "")) {
    throw new Error(`card must be exactly 6 non-empty lines, got ${lines.length}`);
  }
  // Structure: title line, one ingredient line, three numbered steps,
  // then the rescue tip — in that order, nothing trailing.
  if (!lines[0].includes("(serves 1, 10 min)")) {
    throw new Error("title must state servings and total time");
  }
  if (!lines[1].startsWith("From the cupboard:")) {
    throw new Error("ingredient line must open the card body");
  }
  for (let step = 1; step <= 3; step++) {
    if (!lines[1 + step].startsWith(`${step}. `)) {
      throw new Error(`method step ${step} missing or out of order`);
    }
  }
  if (!lines[5].startsWith("Pro tip:")) {
    throw new Error("card must end with the rescue pro tip");
  }
  // Every cupboard staple the method relies on must be quantified up
  // front, so a half-asleep cook never discovers a missing amount.
  const staples = [
    "85g instant noodles", "2 tbsp peanut butter", "1 tbsp soy sauce",
    "2 tsp chili crisp", "1 tsp sugar", "2 tsp rice vinegar",
    "1/2 tsp garlic powder", "80g frozen peas", "1 egg",
    "60ml hot noodle water",
  ];
  for (const staple of staples) {
    if (!lines[1].includes(staple)) {
      throw new Error(`ingredient line missing quantified: ${staple}`);
    }
  }
  // The memorable ratio is the recipe's backbone: peanut:soy:acid-sweet
  // at 2:1:1 keeps the sauce glossy, never cloying or flat.
  if (!card.includes("2:1:1 peanut:soy:acid-sweet")) {
    throw new Error("sauce ratio 2:1:1 must stay on the card");
  }
  if (!card.includes("Save 60ml cooking water")) {
    throw new Error("method must reserve the noodle water for the sauce");
  }
  // Timing + rescue guards: the 10-minute promise rests on the 3-min
  // boil (egg in for the last 2) and the 30-second toss; the tip's
  // two fixes (thin with water, rebalance salt with sugar/acid) are
  // the "rescue" the brief asks for, so neither may be trimmed away.
  for (const cue of ["Boil noodles + peas 3 min", "last 2 min",
                     "30 seconds", "1 tbsp at a time",
                     "pinch more sugar and acid"]) {
    if (!card.includes(cue)) {
      throw new Error(`card missing timing/rescue cue: ${cue}`);
    }
  }
}
checkCard(CARD);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), CARD, "utf8");
