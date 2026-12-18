"use client";

import Link from "next/link";
import { useAuth } from "./auth-provider";
import { usePrivateSets } from "./use-private-sets";
import { importLink, importParts } from "@/lib/import-link";

// One tap on an iPad: opens the KanjiJourney app and adds the signed-in student's own practice set. A long
// kanjijourney:// link is not tappable in most texts and emails, so this short https page carries it (12-13). Since
// 12-18 the set comes only to its own student's sign-in (Jay 13:02/13:07), so the links are built here, never in the
// page. A big set goes in parts: links over 2,048 characters are cut (lib/import-link.ts).

export default function IpadImport() {
  const { user, loading } = useAuth();
  const sets = usePrivateSets();
  if (loading) return null;
  if (!user) return <>
    <p className="mt-2 text-sm text-muted">Sign in with your Google account to bring your kanji to the iPad app.</p>
    <Link href="/sign-in" className="mt-8 flex min-h-14 items-center justify-center rounded-sm bg-accent px-4 text-lg font-semibold text-paper">Sign in</Link>
  </>;
  if (!sets.length) return <p className="mt-4 text-sm text-muted">There is no practice set on this account yet.</p>;
  return <>
    {sets.map(set => {
      const literals = set.kanji.map(k => k.literal), preview = literals.slice(0, 12), parts = importParts(literals);
      return <section key={set.id} className="mt-6">
        <p className="text-sm text-muted">{set.name}: {literals.length} kanji are ready for you.</p>
        <div className="mx-auto mt-4 grid max-w-xs grid-cols-6 gap-1" aria-hidden="true">
          {preview.map(k => <span key={k} className="flex aspect-square items-center justify-center border border-line bg-card text-2xl"
            style={{ fontFamily: "var(--font-kanji)" }}>{k}</span>)}
        </div>
        {literals.length > preview.length && <p className="mt-2 text-xs text-muted">and {literals.length - preview.length} more</p>}
        {parts.length > 1 && <p className="mt-6 text-sm text-muted">Tap each part once, in order. Kanji you already have are skipped.</p>}
        {parts.map((part, i) => <a key={i} href={importLink(part)}
          className="mt-4 flex min-h-14 items-center justify-center rounded-sm bg-accent px-4 text-lg font-semibold text-paper">
          {parts.length > 1 ? `Open part ${i + 1} of ${parts.length} (${part.length} kanji)` : "Open in KanjiJourney"}
        </a>)}
      </section>;
    })}
    <p className="mt-3 text-sm text-muted">The iPad asks “Open in KanjiJourney?” Tap <b className="text-ink">Open</b>.</p>
  </>;
}
