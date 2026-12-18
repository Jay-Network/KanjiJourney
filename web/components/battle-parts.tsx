"use client";

import type { GradeAnswer } from "@/lib/sentence-battle";
import type { Fighter } from "@/lib/battle";
import { LevelBadge, rarityStyle } from "./kanji-mark";
import styles from "./battle.module.css";

// Parts shared by battles with a computer rival (battle.tsx) and with a real player (live-battle.tsx).

export type Line = { text: string; tone?: "good" | "bad" };
/** One strike to animate (Jay 12-17 ~12:00: "animate which kanji is attacking which. Just start simple"). */
export type Hit = { from: number; to: number; landed: boolean };
export type Anim = { key: number; player?: Hit; rival?: Hit };

export function Side({ title, team, index, mine = false, anim }: { title: string; team: Fighter[]; index: number; mine?: boolean; anim?: Anim }) {
  // The player's deck sits below the rival's: its attacks go up, the rival's come down.
  const attack = mine ? anim?.player : anim?.rival, hitBy = mine ? anim?.rival : anim?.player;
  const late = !mine;   // the rival answers after the player's strike
  return <section className={`${styles.side} ${mine ? styles.mine : ""}`} aria-label={`${title}: ${team[index].literal}`}>
    <strong className={styles.sideName}>{title}</strong>
    <div className={styles.row}>
      {team.map((f, i) => {
        const moves = attack?.from === i ? (mine ? styles.lungeUp : styles.lungeDown) : "";
        const shakes = hitBy?.to === i && hitBy.landed ? (late ? styles.shake : styles.shakeLate) : "";
        return <div key={`${f.literal}-${anim?.key ?? 0}`} style={rarityStyle(f.rarity)}
          className={`${styles.unit} ${i === index && f.hp > 0 ? styles.now : ""} ${f.hp === 0 ? styles.out : ""} ${moves} ${shakes}`}>
          <span className={styles.tile}><span className={styles.glyph} lang="ja">{f.literal}</span><LevelBadge level={f.level} rarity={f.rarity} /></span>
          <progress className={styles.hp} max={f.maxHp} value={f.hp} aria-label={`${f.literal} health`} />
        </div>;
      })}
    </div>
  </section>;
}

/** Asks this site's server, which asks Gemma. Any failure is "unavailable", never a guessed grade. */
export async function askGrade(kanji: string, sentence: string): Promise<GradeAnswer> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch("/api/battle/grade", { method: "POST", signal: controller.signal,
      headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kanji, sentence }) });
    const v = await res.json() as GradeAnswer;
    return res.ok && v?.state === "graded" ? v : { state: "unavailable" };
  } catch { return { state: "unavailable" }; }
  finally { clearTimeout(timer); }
}

export function Lines({ lines }: { lines: Line[] }) {
  return <div className={styles.log}>
    {lines.map((l, i) => <p key={i} className={l.tone ? styles[l.tone] : undefined}>{l.text}</p>)}
  </div>;
}
