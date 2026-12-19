import { readFileSync } from "node:fs";
import path from "node:path";
import { gunzipSync } from "node:zlib";

// One kanji's brush guide: the glyph from a real brush calligraphy typeface (Yuji Syuku, 楷書, SIL OFL 1.1) as one SVG
// path in KanjiVG's 109 x 109 box, built by scripts/brush-guides.py (Jay 12-18 18:58: "the background guide image must
// be from actual calligraphy set"). Public data; read once per server start.

let guides: Record<string, string> | null = null;
function all(): Record<string, string> {
  if (!guides) {
    const file = path.join(process.cwd(), "data", "kanji", "brush-guides.json.gz");
    guides = JSON.parse(gunzipSync(readFileSync(file)).toString("utf8")) as Record<string, string>;
  }
  return guides;
}

export function GET(request: Request) {
  const k = new URL(request.url).searchParams.get("k") ?? "";
  const d = [...k].length === 1 ? all()[k] : undefined;
  if (!d) return Response.json({ path: null }, { status: 404 });
  return Response.json({ path: d }, { headers: { "Cache-Control": "public, max-age=86400" } });
}
