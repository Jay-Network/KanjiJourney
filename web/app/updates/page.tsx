import type { Metadata } from "next";
import updates from "@/data/updates.json";

// Player-facing "What's new", opened from the version number in the header (Jay 12-14 07:01: "add a public
// changelog to somewhere accessible and expandable"). Plain words in data/updates.json; tests keep it in step
// with CHANGELOG.md, version for version.
export const metadata: Metadata = { title: "What's new — KanjiJourney" };

const day = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default function UpdatesPage() {
  return <main className="flex-1 bg-paper text-ink">
    <div className="mx-auto max-w-xl px-5 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">What&apos;s new</h1>
      <p className="mt-2 text-sm text-muted">Each version of KanjiJourney. Tap one to open it.</p>
      <ol className="mt-6 divide-y divide-line border-y border-line">
        {updates.map((u, i) => <li key={u.version}>
          <details open={i === 0} className="group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2 [&::-webkit-details-marker]:hidden">
              <span className="font-semibold">v{u.version}{i === 0 && <span className="ml-2 rounded-sm bg-accent px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-paper">Latest</span>}</span>
              <span className="flex items-center gap-2 text-xs text-muted">{day(u.date)}<span aria-hidden="true" className="transition group-open:rotate-90">›</span></span>
            </summary>
            <ul className="mb-4 ml-5 list-disc space-y-1 text-sm leading-6">
              {u.items.map(item => <li key={item}>{item}</li>)}
            </ul>
          </details>
        </li>)}
      </ol>
    </div>
  </main>;
}
