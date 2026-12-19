"use client";

import { useEffect, useState } from "react";
import { communityCounts, type CommunityCounts } from "@/lib/rival-cloud";

// Jay's owner page: how the community is doing (tutoringjay:0's plan, approved by Jay 12-18: "people signed in this
// week, battles between real players, friend links. Counts only from the hub, no tracker"). One owner-only hub read
// (kanji_community_counts, jayhub:110); plain counts, no names. Jay 12-18 19:40: "I need to grow the community".

function Stat({ value, label }: { value: number; label: string }) {
  return <div className="border border-line bg-card p-3">
    <p className="text-2xl font-semibold tabular-nums">{value.toLocaleString("en-US")}</p>
    <p className="mt-1 text-xs text-muted">{label}</p>
  </div>;
}

export default function CommunityCard() {
  const [counts, setCounts] = useState<CommunityCounts | null | "failed">(null);
  useEffect(() => {
    let gone = false;
    void communityCounts().then(c => { if (!gone) setCounts(c ?? "failed"); });
    return () => { gone = true; };
  }, []);
  return <section className="mt-6" aria-labelledby="community-heading">
    <h2 id="community-heading" className="text-lg font-semibold">Community</h2>
    {counts === null ? <p className="mt-2 text-sm text-muted" role="status">Counting…</p>
      : counts === "failed" ? <p className="mt-2 text-sm text-muted" role="status">The counts did not load. Reload the page to try again.</p>
      : <>
        <p className="mt-1 text-sm text-muted">Last 7 days · counted {new Date(counts.as_of).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {/* The hub's sign-ins cover every site on it (jayhub:110, 013); test accounts never count. */}
          <Stat value={counts.signed_in_7d} label="people signed in, all your sites" />
          <Stat value={counts.battles_7d} label="battles between players" />
          <Stat value={counts.word_battles_7d} label="of them word battles" />
        </div>
        <p className="mt-3 text-sm text-muted">All time</p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <Stat value={counts.players} label="players" />
          <Stat value={counts.battles_total} label="battles between players" />
          <Stat value={counts.friend_links} label="friend links" />
        </div>
      </>}
  </section>;
}
