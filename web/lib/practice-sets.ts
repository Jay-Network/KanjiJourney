import practiceSetA from "@/data/practice-set-a.json";
import practiceSetB from "@/data/practice-set-b.json";

// Notebook sets: every kanji in one student's JayBoard notebook up to its latest page (Jay 12-18: a set each student
// can practice, selectable, and the same sets in the owner's account). Public names are letters only: no student
// name on this public site or in this repo (scripts/check-private-names.py).
export type PracticeSet = { id: string; name: string; literals: string[] };
export const PRACTICE_SETS: PracticeSet[] = [
  { id: "practice-set-a", name: "Practice set A", literals: practiceSetA },
  { id: "practice-set-b", name: "Practice set B", literals: practiceSetB },
];
