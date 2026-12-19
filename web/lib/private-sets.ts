import { authClient } from "./auth";
import type { AlbumKanji } from "./collection";

// A signed-in student's own practice sets (Jay 12-18 13:02 and 13:07: "Make sure <student> doesn't see the other student's set, and
// vice versa. Only I see everyone's"; "<student> signs in and sees his set, period"). The sign-in hub answers
// kanji_my_sets with the sets of this account's confirmed Google address only, or every set for the owner
// (008_kanji_sets.sql, jayhub:110). Guests get none: they play the school grades (and JLPT, if they like).

export type PrivateSet = { id: string; name: string; kanji: AlbumKanji[] };

export async function loadPrivateSets(): Promise<PrivateSet[] | null> {
  const client = authClient();
  if (!client) return [];
  try {
    const { data: session } = await client.auth.getSession();
    if (!session.session) return [];
    const { data, error } = await client.rpc("kanji_my_sets");
    if (error || !Array.isArray(data)) return null;
    const rows = (data as { id: string; name: string; kanji: unknown }[])
      .map(r => ({ id: r.id, name: r.name, kanji: Array.isArray(r.kanji) ? r.kanji.filter((k): k is string => typeof k === "string") : [] }));
    const literals = [...new Set(rows.flatMap(r => r.kanji))];
    if (!literals.length) return rows.map(r => ({ id: r.id, name: r.name, kanji: [] }));
    const res = await fetch("/api/kanji", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ literals }) });
    if (!res.ok) return null;
    const by = new Map(((await res.json()) as { kanji: AlbumKanji[] }).kanji.map(k => [k.literal, k]));
    return rows.map(r => ({ id: r.id, name: r.name, kanji: r.kanji.flatMap(l => by.has(l) ? [by.get(l)!] : []) }));
  } catch { return null; }
}
