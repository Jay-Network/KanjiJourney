"use client";

import { useMemo, useRef, useState, type PointerEvent } from "react";
import { matchesStroke, samplePath, strokePaths, type Point } from "@/lib/writing";
import type { AlbumKanji } from "@/lib/collection";
import styles from "./writing-practice.module.css";

export default function WritingPractice({ kanji, onComplete, onClose, onFreeHand }: {
  kanji: AlbumKanji; onComplete: (clean: boolean) => string; onClose: () => void; onFreeHand: () => void;
}) {
  const paths = useMemo(() => strokePaths(kanji.strokeSvg), [kanji.strokeSvg]);
  const [step, setStep] = useState(0);
  const [ink, setInk] = useState<Point[]>([]);
  const [hint, setHint] = useState(true);
  const [mistakes, setMistakes] = useState(0);
  const [correction, setCorrection] = useState<Point | null>(null);
  const [reward, setReward] = useState("");
  const gesture = useRef<{ pointer: number; points: Point[] } | null>(null);
  const completed = useRef(false);
  const corrected = useRef(false);
  const samples = useRef<Point[][] | null>(null);

  function point(event: PointerEvent<SVGSVGElement>): Point {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * 109 / rect.width, y: (event.clientY - rect.top) * 109 / rect.height };
  }

  function start(event: PointerEvent<SVGSVGElement>) {
    if (completed.current || gesture.current || !event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    const p = point(event);
    gesture.current = { pointer: event.pointerId, points: [p] };
    event.currentTarget.setPointerCapture(event.pointerId);
    setInk([p]);
  }

  function move(event: PointerEvent<SVGSVGElement>) {
    if (gesture.current?.pointer !== event.pointerId) return;
    const points = gesture.current.points;
    const p = point(event), last = points[points.length - 1];
    if (Math.hypot(p.x - last.x, p.y - last.y) > .3) points.push(p);
    setInk([...points]);
  }

  function finish(event: PointerEvent<SVGSVGElement>) {
    if (gesture.current?.pointer !== event.pointerId) return;
    const drawn = [...gesture.current.points, point(event)];
    gesture.current = null;
    setInk([]);
    event.currentTarget.releasePointerCapture(event.pointerId);
    samples.current ??= paths.map(samplePath);
    if (!matchesStroke(drawn, samples.current[step])) {
      corrected.current = true;
      setMistakes(n => n + 1);
      setCorrection(samples.current[step][0]);
      return;
    }
    setCorrection(null);
    setStep(step + 1);
    if (step + 1 === paths.length && !completed.current) {
      completed.current = true;
      setReward(onComplete(!corrected.current));
    }
  }

  function cancel(event: PointerEvent<SVGSVGElement>) {
    if (gesture.current?.pointer === event.pointerId) { gesture.current = null; setInk([]); }
  }

  return <div className={styles.practice}>
    <button type="button" className={styles.close} aria-label="Back to album" onClick={onClose}>×</button>
    <h2 id="writing-title" tabIndex={-1}>{reward ? "Written well." : <>Write <span className="font-kanji">{kanji.literal}</span></>}</h2>
    <p className={styles.meaning}>{kanji.meanings[0]} · {paths.length} strokes</p>
    <div className={styles.boardWrap}>
      <svg className={`${styles.board} ${correction ? styles.shake : ""}`} key={mistakes}
        viewBox="0 0 109 109" aria-label={`Writing canvas for ${kanji.literal}`} role="img"
        onPointerDown={start} onPointerMove={move} onPointerUp={finish}
        onPointerCancel={cancel} onLostPointerCapture={cancel}>
        <path d="M54.5 0V109M0 54.5H109" className={styles.grid} />
        {hint && paths.map((p, i) => <path key={i} d={p} className={styles.ghost} />)}
        {paths.slice(0, step).map((p, i) => <path key={i} d={p} className={styles.accepted} data-accepted-stroke={i + 1} />)}
        {correction && paths[step] && <path d={paths[step]} pathLength={1} className={styles.correction} data-correction-stroke={step + 1} />}
        {correction && <circle cx={correction.x} cy={correction.y} r="2" className={styles.startDot} />}
        {ink.length > 1 && <polyline points={ink.map(p => `${p.x},${p.y}`).join(" ")} className={styles.accepted} />}
      </svg>
    </div>
    <p className={styles.status} role="status">{reward || (correction
      ? `Try stroke ${step + 1} again. Follow the red line from the dot.`
      : `Stroke ${step + 1} of ${paths.length} · Draw with your finger or pen.`)}</p>
    {reward ? <button type="button" className={styles.done} onClick={onClose}>Back to my album</button>
      : <button type="button" className={styles.hint} aria-pressed={hint} onClick={() => setHint(!hint)}>{hint ? "Hide hint" : "Show hint"}</button>}
    {reward && mistakes === 0 && <button type="button" className={styles.freeHand} onClick={onFreeHand}>Try free hand →</button>}
    <details className={styles.credit}>
      <summary className="info-toggle" aria-label="About writing practice">i</summary>
      <p>Your kanji grows when you write it. Order, direction and shape are checked in this browser.</p>
      <p>Stroke paths: <a href="https://kanjivg.tagaini.net/">KanjiVG</a>, © 2009–2026 Ulrich Apel.
        {" "}<a href="https://creativecommons.org/licenses/by-sa/3.0/">Creative Commons Attribution-Share Alike 3.0</a>.
        Paths extracted from the original SVGs; displayed with practice guides and ink styling.</p>
    </details>
  </div>;
}
