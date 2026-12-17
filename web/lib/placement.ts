// Placement test (Android's PlacementTestViewModel on the web): Hiragana, Katakana, then kanji from N5 up to N1,
// five questions a stage; 4 of 5 passes it, and the first stage missed ends the test. The web sorts kanji by JLPT
// level, so the kanji stages are N5 to N1 instead of school grades. Pure rules, unit-tested.

export const PER_STAGE = 5;
export const PASS = 4;
export const PLACEMENT_KEY = "kanjijourney-placement-v1";

export type StageId = "hiragana" | "katakana" | "n5" | "n4" | "n3" | "n2" | "n1";
export const STAGES: { id: StageId; name: string }[] = [
  { id: "hiragana", name: "Hiragana" }, { id: "katakana", name: "Katakana" },
  { id: "n5", name: "N5" }, { id: "n4", name: "N4" }, { id: "n3", name: "N3" }, { id: "n2", name: "N2" }, { id: "n1", name: "N1" },
];

/** One item of a stage's pool: what is shown and its answer (a romanization or a meaning). */
export type Item = { shown: string; answer: string };
export type Question = { shown: string; answer: string; choices: string[]; prompt: string };

function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Five questions from a stage's pool, four choices each, all different, the answer among them. */
export function stageQuestions(stage: StageId, pool: Item[], random: () => number = Math.random): Question[] {
  const answers = [...new Set(pool.map(i => i.answer))];
  if (answers.length < 4 || pool.length < PER_STAGE) return [];
  const prompt = stage === "hiragana" || stage === "katakana" ? "How is it read?" : "What does it mean?";
  return shuffle(pool, random).slice(0, PER_STAGE).map(item => ({
    shown: item.shown, answer: item.answer, prompt,
    choices: shuffle([item.answer, ...shuffle(answers.filter(a => a !== item.answer), random).slice(0, 3)], random),
  }));
}

export type StageResult = { id: StageId; right: number; of: number };

/** The highest stage passed in a row from the start; null when even Hiragana was not passed. */
export function placement(results: StageResult[]): StageId | null {
  let best: StageId | null = null;
  for (const stage of STAGES) {
    const r = results.find(x => x.id === stage.id);
    if (!r || r.right < PASS) break;
    best = stage.id;
  }
  return best;
}

/** Where to practise next: the JLPT level just above the last kanji stage passed (kana only: N5). */
export function recommendedLevel(best: StageId | null): 5 | 4 | 3 | 2 | 1 {
  const order: StageId[] = ["n5", "n4", "n3", "n2", "n1"];
  const i = best ? order.indexOf(best) : -1;
  return (i < 0 ? 5 : Math.max(1, 4 - i)) as 5 | 4 | 3 | 2 | 1;
}

/** Plain words for the result. */
export function verdict(best: StageId | null): string {
  if (!best) return "Start with hiragana: the Kana Reference under Reference on Home shows every sign.";
  if (best === "hiragana") return "You read hiragana. Katakana is next, then the N5 kanji.";
  if (best === "katakana") return "You read both kana. Start with the N5 kanji.";
  if (best === "n1") return "You passed every stage, N1 included. Impressive!";
  return `You know your ${STAGES.find(s => s.id === best)!.name} kanji. Practise the next level up.`;
}
