// The set a player practices: chosen on the Album or Battle tabs, remembered in this browser, and shared by both
// pages, so a student who picks their notebook set finds it there next time. A link can name one: /album?set=<id>.
// v2 since the school grades became the main path (12-18): an old pick of N5 no longer decides where a player opens.
export const SET_CHOICE_KEY = "kanjijourney-set-v2";

/** The set to open: the one asked for (link first, then the last pick) when it exists, else the first set. */
export function readSetChoice(wanted: (string | null | undefined)[], ids: string[]): string {
  return wanted.find((id): id is string => typeof id === "string" && ids.includes(id)) ?? ids[0];
}
