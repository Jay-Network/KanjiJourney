// The set a player practices: chosen on the Album or Battle tabs, remembered in this browser, and shared by both
// pages, so a student who picks their notebook set finds it there next time. A link can name one: /album?set=<id>.
export const SET_CHOICE_KEY = "kanjijourney-set-v1";

/** The set to open: the one asked for (link first, then the last pick) when it exists, else the first set. */
export function readSetChoice(wanted: (string | null | undefined)[], ids: string[]): string {
  return wanted.find((id): id is string => typeof id === "string" && ids.includes(id)) ?? ids[0];
}
