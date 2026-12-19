import { GRADE_SETS } from "./grade-sets";

// Which kanji a Quiz or Browse page shows: a school grade (the main path) or a JLPT level (the extra option).
// Links: ?set=g1 ... ?set=jh, ?set=n5 ... ?set=n1; an old ?level=5 link still opens N5.

const JLPT_KEYS = ["n5", "n4", "n3", "n2", "n1"] as const;
export const PATH_KEYS: readonly string[] = [...GRADE_SETS.map(g => g.id), ...JLPT_KEYS];

export function pathKey(params: { set?: string; level?: string }): string {
  if (params.set && PATH_KEYS.includes(params.set)) return params.set;
  if (params.level && ["1", "2", "3", "4", "5"].includes(params.level)) return `n${params.level}`;
  return "g1";
}

export function pathLabel(key: string): string {
  return GRADE_SETS.find(g => g.id === key)?.name ?? `JLPT ${key.toUpperCase()}`;
}

export const PATH_ROWS = [
  { label: "", keys: GRADE_SETS.map(g => ({ key: g.id, name: g.name })) },
  { label: "JLPT", keys: JLPT_KEYS.map(k => ({ key: k, name: k.toUpperCase() })) },
];
