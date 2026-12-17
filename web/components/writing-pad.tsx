"use client";

import { useRef, useState, type PointerEvent } from "react";
import type { Point } from "@/lib/writing";
import styles from "./writing-practice.module.css";

/**
 * A square to write a whole kanji on, stroke by stroke. With `paths` it shows the kanji as a faint outline
 * (no numbers, no order hints); without, the square is blank. The parent keeps the strokes and grades them.
 */
export default function WritingPad({ paths, strokes, onChange, disabled = false, label }: {
  paths?: string[]; strokes: Point[][]; onChange: (strokes: Point[][]) => void; disabled?: boolean; label: string;
}) {
  const [ink, setInk] = useState<Point[]>([]);
  const gesture = useRef<{ pointer: number; points: Point[] } | null>(null);

  function point(event: PointerEvent<SVGSVGElement>): Point {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: Math.max(0, Math.min(109, (event.clientX - rect.left) * 109 / rect.width)),
      y: Math.max(0, Math.min(109, (event.clientY - rect.top) * 109 / rect.height)) };
  }
  function start(event: PointerEvent<SVGSVGElement>) {
    if (disabled || gesture.current || !event.isPrimary || event.button !== 0 || strokes.length >= 40) return;
    event.preventDefault();
    gesture.current = { pointer: event.pointerId, points: [point(event)] };
    event.currentTarget.setPointerCapture(event.pointerId);
    setInk(gesture.current.points);
  }
  function move(event: PointerEvent<SVGSVGElement>) {
    if (gesture.current?.pointer !== event.pointerId) return;
    const points = gesture.current.points, p = point(event), last = points[points.length - 1];
    if (Math.hypot(p.x - last.x, p.y - last.y) > .3) points.push(p);
    if (points.length > 1024) gesture.current.points = points.filter((_, i) => i % 2 === 0 || i === points.length - 1);
    setInk([...gesture.current.points]);
  }
  function finish(event: PointerEvent<SVGSVGElement>) {
    if (gesture.current?.pointer !== event.pointerId) return;
    const drawn = [...gesture.current.points, point(event)];
    gesture.current = null;
    event.currentTarget.releasePointerCapture(event.pointerId);
    setInk([]);
    onChange([...strokes, drawn]);
  }
  // A cancelled touch (a call, a palm, a scroll) drops only the stroke in progress.
  function cancel(event: PointerEvent<SVGSVGElement>) {
    if (gesture.current?.pointer === event.pointerId) { gesture.current = null; setInk([]); }
  }

  return <div className={styles.boardWrap}>
    <svg className={styles.board} viewBox="0 0 109 109" aria-label={label} role="img" data-writing-pad
      onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={cancel} onLostPointerCapture={cancel}>
      <path d="M54.5 0V109M0 54.5H109" className={styles.grid} />
      {paths?.map((p, i) => <path key={i} d={p} className={styles.ghost} data-ghost-stroke={i + 1} />)}
      {strokes.map((points, i) => <polyline key={i} className={styles.accepted} points={points.map(p => `${p.x},${p.y}`).join(" ")} />)}
      {ink.length > 1 && <polyline className={styles.accepted} points={ink.map(p => `${p.x},${p.y}`).join(" ")} />}
    </svg>
  </div>;
}
