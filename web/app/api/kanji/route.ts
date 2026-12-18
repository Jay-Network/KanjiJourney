import { compactKanji } from "@/lib/album-sets";

// Dictionary data (meanings, readings, stroke paths, an example word) for the kanji a page asks for: a signed-in
// student's practice set arrives from the sign-in hub as a list of kanji, and this fills in their data. Public data
// only; the request names no set and no player.
export const runtime = "nodejs";
const MAX = 1500;

export async function POST(request: Request) {
  let literals: unknown;
  try { literals = ((await request.json()) as { literals?: unknown })?.literals; } catch { literals = null; }
  if (!Array.isArray(literals) || literals.length > MAX) return Response.json({ kanji: [] }, { status: 400 });
  const wanted = [...new Set(literals.filter((l): l is string => typeof l === "string" && [...l].length === 1))];
  return Response.json({ kanji: compactKanji(wanted) }, { headers: { "Cache-Control": "no-store" } });
}
