"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { samplePath, strokePaths, type Point } from "@/lib/writing";
import { gradeWriting, type WritingGrade } from "@/lib/freehand";
import { templateTip, validModelTip } from "@/lib/writing-tips";
import type { AlbumKanji } from "@/lib/collection";
import styles from "./writing-practice.module.css";

export default function FreehandPractice({ kanji, onComplete, onClose, onGuided }: {
  kanji: AlbumKanji; onComplete: () => string; onClose: () => void; onGuided: () => void;
}) {
  const paths = useMemo(() => strokePaths(kanji.strokeSvg), [kanji.strokeSvg]);
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [ink, setInk] = useState<Point[]>([]);
  const [grade, setGrade] = useState<WritingGrade | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const [reward, setReward] = useState("");
  const gesture = useRef<{ pointer: number; points: Point[] } | null>(null);
  const submitted = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);

  useEffect(() => {
    if (!grade?.findings.length) return;
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8500);
    fetch("/api/tip", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kanji: kanji.literal, findings: grade.findings }),
      signal: controller.signal, cache: "no-store" })
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (active && validModelTip(data?.tip, grade.findings)) setTip(data.tip); })
      .catch(() => { /* The template remains useful without a model. */ })
      .finally(() => clearTimeout(timer));
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [grade, kanji.literal]);

  function point(event: PointerEvent<SVGSVGElement>): Point {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: Math.max(0, Math.min(109, (event.clientX - rect.left) * 109 / rect.width)),
      y: Math.max(0, Math.min(109, (event.clientY - rect.top) * 109 / rect.height)) };
  }
  function start(event: PointerEvent<SVGSVGElement>) {
    if (submitted.current || gesture.current || !event.isPrimary || event.button !== 0 || strokes.length >= 80) return;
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
    setStrokes(previous => [...previous, drawn]);
    setInk([]);
  }
  function cancel(event: PointerEvent<SVGSVGElement>) {
    if (gesture.current?.pointer === event.pointerId) { gesture.current = null; setInk([]); }
  }
  function done() {
    if (submitted.current || gesture.current) return;
    submitted.current = true;
    const result = gradeWriting(strokes, paths.map(samplePath));
    setGrade(result);
    if (result.passed) setReward(onComplete());
  }
  function clear() {
    gesture.current = null; submitted.current = false;
    setStrokes([]); setInk([]); setGrade(null); setTip(null); setReward("");
  }

  return <div className={styles.practice}>
    <button type="button" className={styles.close} aria-label="Back to album" onClick={onClose}>×</button>
    <h2 id="writing-title" tabIndex={-1} ref={heading}>{grade?.passed ? "Written well." : <>Free hand <span className="font-kanji">{kanji.literal}</span></>}</h2>
    <p className={styles.meaning}>{kanji.meanings[0]}</p>
    <div className={styles.boardWrap}>
      <svg className={styles.board} viewBox="0 0 109 109" aria-label={`Free-hand canvas for ${kanji.literal}`} role="img"
        onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={cancel} onLostPointerCapture={cancel}>
        {strokes.map((points, i) => <polyline key={i} className={styles.accepted} points={points.map(p => `${p.x},${p.y}`).join(" ")} />)}
        {ink.length > 1 && <polyline className={styles.accepted} points={ink.map(p => `${p.x},${p.y}`).join(" ")} />}
      </svg>
    </div>
    {grade ? <div className={styles.result} aria-live="polite">
      <p className={styles.score}>{grade.score}<span> / 100</span></p>
      <p className={styles.tip} data-tip-source={tip ? "model" : "template"}>{tip || templateTip(grade.findings)}</p>
      {reward && <p className={styles.growth}>{reward}</p>}
      {grade.findings.length > 0 && <details className={styles.checks}>
        <summary>See writing checks</summary>
        <ul>{grade.findings.map((finding, i) => <li key={i}>{templateTip([finding])}</li>)}</ul>
      </details>}
    </div> : <p className={styles.status}>Write the whole kanji, then tap Done.</p>}
    <div className={styles.freeControls}>
      {grade ? <>
        <button type="button" className={styles.hint} onClick={clear}>Try again</button>
        <button type="button" className={styles.done} onClick={onClose}>My album</button>
      </> : <>
        <button type="button" className={styles.hint} onClick={clear} disabled={!strokes.length}>Clear</button>
        <button type="button" className={styles.hint} onClick={() => setStrokes(previous => previous.slice(0, -1))} disabled={!strokes.length}>Undo</button>
        <button type="button" className={styles.done} onClick={done} disabled={!strokes.length}>Done</button>
      </>}
    </div>
    {grade && !grade.passed && <button type="button" className={styles.freeHand} onClick={onGuided}>Practise with guides</button>}
    <details className={styles.credit}>
      <summary className="info-toggle" aria-label="About free-hand practice">i</summary>
      <p>Your drawing is checked in this browser. A score of 80 or more helps your kanji grow.</p>
      <p>Only the kanji and the check results can reach our in-house model for a short tip. Your drawing stays here.</p>
      <p>Stroke paths: <a href="https://kanjivg.tagaini.net/">KanjiVG</a>, © 2009–2026 Ulrich Apel, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>. Paths are used for practice checks.</p>
    </details>
  </div>;
}
