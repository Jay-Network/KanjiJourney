// The iPad app's import link (kanjijourney://import?kanji=...). Links longer than 2,048 characters are cut: on 12-18
// the simulator run of a 433-kanji set (4,376 characters) received exactly the first 202 kanji, 2,047 characters
// (run 50351564545). So a big set goes in parts, each well under that limit; the app skips kanji it already has, so
// tapping every part (or one twice) is safe. Same link form as before: kanji percent-encoded, commas left plain.
export const LINK_LIMIT = 1900;
const head = "kanjijourney://import?kanji=", tail = "&source=tutoringjay";

export const importLink = (kanji: string[]) => head + kanji.map(k => encodeURIComponent(k)).join(",") + tail;

/** The set in order, cut into links that each stay under LINK_LIMIT characters. */
export function importParts(kanji: string[], limit = LINK_LIMIT): string[][] {
  const parts: string[][] = [];
  let part: string[] = [], length = head.length + tail.length;
  for (const k of kanji) {
    const add = encodeURIComponent(k).length + (part.length ? 1 : 0);
    if (part.length && length + add > limit) { parts.push(part); part = []; length = head.length + tail.length; }
    length += encodeURIComponent(k).length + (part.length ? 1 : 0);
    part.push(k);
  }
  if (part.length) parts.push(part);
  return parts;
}
