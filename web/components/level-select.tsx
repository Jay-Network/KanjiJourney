"use client";

import styles from "./level-select.module.css";

export type LevelGroup = { label: string; options: { id: string; name: string }[] };

/**
 * One compact row, one closed dropdown per category (Jay 12-19 00:28: "Instead of listing all levels next to each other,
 * make a dropdown for each category. Don't clutter the UI, especially the top"). The dropdown that holds the current
 * level shows it; the others show their category name. Native selects: they open by touch and keyboard everywhere.
 */
export default function LevelSelect({ groups, value, onChange, label = "Choose kanji", center = false }: {
  groups: LevelGroup[]; value: string; onChange: (id: string) => void; label?: string; center?: boolean;
}) {
  return <div className={`${styles.row} ${center ? styles.center : ""}`} role="group" aria-label={label}>
    {groups.filter(g => g.options.length > 0).map(g => {
      const on = g.options.some(o => o.id === value);
      return <span key={g.label} className={styles.box} data-on={on || undefined}>
        <select aria-label={g.label} value={on ? value : ""} onChange={e => { if (e.target.value) onChange(e.target.value); }}>
          {!on && <option value="" disabled>{g.label}</option>}
          {g.options.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
      </span>;
    })}
  </div>;
}

/** The album sets in their three categories: school grade, the player's own practice sets, JLPT. */
export function setGroups(sets: { id: string; name: string; group?: "grade" | "jlpt" }[]): LevelGroup[] {
  return [
    { label: "School grade", options: sets.filter(s => s.group === "grade") },
    { label: "Practice sets", options: sets.filter(s => !s.group) },
    { label: "JLPT", options: sets.filter(s => s.group === "jlpt").map(s => ({ id: s.id, name: `JLPT ${s.name}` })) },
  ];
}
