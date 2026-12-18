import Link from "next/link";
import Friends from "@/components/friends";

export const metadata = { title: "Friends — KanjiJourney" };

export default function FriendsPage() {
  return <main className="flex-1 bg-paper text-ink">
    <div className="mx-auto max-w-md px-4 pb-12 pt-6">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Friends</h1>
        <span className="flex items-center">
          <Link href="/battle" className="inline-flex min-h-11 items-center px-2 text-sm text-accent">Battle</Link>
          <Link href="/" aria-label="All activities" className="inline-flex min-h-11 min-w-11 items-center justify-center text-xl text-muted">⌂</Link>
        </span>
      </div>
      <Friends />
      <details className="mt-6 text-xs text-muted">
        <summary className="info-toggle flex min-h-11 w-11 items-center justify-center" aria-label="About friends">i</summary>
        <p className="mt-2 leading-6">Friends find each other by a code given in person, or by both tapping Add friend after a battle. Players see only game names picked from a list. The only words players send each other are four stamps in battle. You can remove a friend any time, and report or block any rival in battle.</p>
      </details>
    </div>
  </main>;
}
