import { readFileSync } from "node:fs";
import path from "node:path";

export const dynamic = "force-dynamic";

export function GET() {
  const version = readFileSync(path.join(process.cwd(), "VERSION"), "utf8").trim();
  return Response.json({ version }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}
