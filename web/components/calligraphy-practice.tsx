"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { samplePath, strokePaths } from "@/lib/writing";
import { ENDINGS, expectedEndings, gradeCalligraphy, type CalligraphyGrade, type InkPoint } from "@/lib/calligraphy";
import type { AlbumKanji } from "@/lib/collection";
import styles from "./writing-practice.module.css";

type Live = { pointer: number; start: number; points: InkPoint[] };

// Brush width: with a pen it follows pressure; with a finger or mouse it follows speed (slow = wide), like a brush.
function widths(points: InkPoint[]): number[] {
  return points.map((p, i) => {
    if (p.p > 0) return 1.2 + p.p * 5.2;
    const q = points[Math.max(0, i - 2)], dt = Math.max(1, p.t - q.t);
    const speed = Math.hypot(p.x - q.x, p.y - q.y) / dt; // board units per ms
    return Math.max(1.4, Math.min(5.5, 5.5 - speed * 9));
  });
}

function Brush({ points, className }: { points: InkPoint[]; className: string }) {
  const w = widths(points);
  return <g className={className}>
    {points.slice(1).map((p, i) => <line key={i} x1={points[i].x} y1={points[i].y} x2={p.x} y2={p.y}
      strokeWidth={(w[i] + w[i + 1]) / 2} strokeLinecap="round" />)}
  </g>;
}

export default function CalligraphyPractice({ kanji, onComplete, onClose }: {
  kanji: AlbumKanji; onComplete: (grade: CalligraphyGrade) => string; onClose: () => void;
}) {
  const paths = useMemo(() => strokePaths(kanji.strokeSvg), [kanji.strokeSvg]);
  const types = useMemo(() => kanji.strokeTypes ?? [], [kanji.strokeTypes]);
  // The guide is the kanji as a calligrapher's brush wrote it (Yuji Syuku, 楷書): tapered はらい, stopped とめ, flicked
  // はね (Jay 12-18 18:58). Until it loads, or if it cannot, the stroke lines guide as before.
  const [guide, setGuide] = useState<string | null>(null);
  useEffect(() => {
    let gone = false;
    void fetch(`/api/brush-guide?k=${encodeURIComponent(kanji.literal)}`)
      .then(r => r.ok ? r.json() as Promise<{ path: string | null }> : null)
      .then(body => { if (!gone && body?.path) setGuide(body.path); })
      .catch(() => { /* the stroke lines stay as the guide */ });
    return () => { gone = true; };
  }, [kanji.literal]);
  const [strokes, setStrokes] = useState<InkPoint[][]>([]);
  const [ink, setInk] = useState<InkPoint[]>([]);
  const [grade, setGrade] = useState<CalligraphyGrade | null>(null);
  const [reward, setReward] = useState("");
  // Stylus note (Jay 12-14): shown on phones and computers, and on a tablet once a stroke is drawn without a pen.
  const [penSeen, setPenSeen] = useState(false);
  const [noPen, setNoPen] = useState(false);
  const live = useRef<Live | null>(null);
  const submitted = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => {
    const tablet = navigator.maxTouchPoints > 1 && Math.min(window.screen.width, window.screen.height) >= 600;
    if (!tablet) queueMicrotask(() => setNoPen(true));
  }, []);

  type Raw = { clientX: number; clientY: number; timeStamp: number; pointerType: string; pressure: number };
  function at(board: Element, e: Raw, start: number): InkPoint {
    const rect = board.getBoundingClientRect();
    return { x: Math.max(0, Math.min(109, (e.clientX - rect.left) * 109 / rect.width)),
      y: Math.max(0, Math.min(109, (e.clientY - rect.top) * 109 / rect.height)),
      t: e.timeStamp - start, p: e.pointerType === "pen" ? Math.max(.05, e.pressure || 0) : 0 };
  }
  function start(event: PointerEvent<SVGSVGElement>) {
    if (submitted.current || live.current || !event.isPrimary || event.button !== 0 || strokes.length >= 60) return;
    event.preventDefault();
    if (event.pointerType === "pen") { setPenSeen(true); setNoPen(false); } else if (!penSeen) setNoPen(true);
    live.current = { pointer: event.pointerId, start: event.timeStamp, points: [] };
    live.current.points.push(at(event.currentTarget, event, event.timeStamp));
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* synthetic or lost pointer: keep drawing */ }
    setInk([...live.current.points]);
  }
  function move(event: PointerEvent<SVGSVGElement>) {
    const g = live.current;
    if (!g || g.pointer !== event.pointerId) return;
    // A pen reports many more points than the screen draws; take them all for a true ending.
    const events = typeof event.nativeEvent.getCoalescedEvents === "function" ? event.nativeEvent.getCoalescedEvents() : [];
    for (const e of events.length ? events : [event.nativeEvent]) {
      const p = at(event.currentTarget, e, g.start);
      const last = g.points[g.points.length - 1];
      if (Math.hypot(p.x - last.x, p.y - last.y) > .25) g.points.push(p);
    }
    if (g.points.length > 1500) g.points = g.points.filter((_, i) => i % 2 === 0 || i === g.points.length - 1);
    setInk([...g.points]);
  }
  function finish(event: PointerEvent<SVGSVGElement>) {
    const g = live.current;
    if (!g || g.pointer !== event.pointerId) return;
    const drawn = [...g.points, at(event.currentTarget, event, g.start)];
    live.current = null;
    try { event.currentTarget.releasePointerCapture(event.pointerId); } catch { /* already released */ }
    setStrokes(previous => [...previous, drawn]);
    setInk([]);
  }
  function cancel(event: PointerEvent<SVGSVGElement>) {
    if (live.current?.pointer === event.pointerId) { live.current = null; setInk([]); }
  }
  function done() {
    if (submitted.current || live.current) return;
    submitted.current = true;
    const result = gradeCalligraphy(strokes, paths.map(samplePath), types);
    setGrade(result);
    setReward(onComplete(result));
  }
  function clear() {
    live.current = null; submitted.current = false;
    setStrokes([]); setInk([]); setGrade(null); setReward("");
  }

  return <div className={styles.practice}>
    <button type="button" className={styles.close} aria-label="Back to album" onClick={onClose}>×</button>
    <h2 id="writing-title" tabIndex={-1} ref={heading}>Brush <span className="font-kanji">{kanji.literal}</span></h2>
    <p className={styles.meaning}>{kanji.meanings[0]} · finish each stroke right: とめ stop, はね flick, はらい sweep</p>
    {noPen && !penSeen && <p className={styles.penNote} role="note">Brush works best on an iPad or tablet with an Apple Pencil or stylus. You can still play with a finger or mouse.</p>}
    <div className={styles.boardWrap}>
      <svg className={styles.board} viewBox="0 0 109 109" aria-label={`Brush canvas for ${kanji.literal}`} role="img"
        onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={cancel} onLostPointerCapture={cancel}>
        {guide ? <path d={guide} className={styles.brushGuideGlyph} data-guide="brush" />
          : paths.map((d, i) => <path key={i} d={d} className={styles.brushGuide} />)}
        {strokes.map((points, i) => <Brush key={i} points={points} className={styles.brushInk} />)}
        {ink.length > 1 && <Brush points={ink} className={styles.brushInk} />}
      </svg>
    </div>
    {grade ? <div className={styles.result} aria-live="polite">
      <p className={styles.score}>{grade.endingsRight}<span> / {grade.endingsTotal} endings</span></p>
      <p className={styles.tip}>{grade.points > 0 ? `+${grade.points} points` : "No points this time. Try the endings again."}</p>
      {reward && <p className={styles.growth}>{reward}</p>}
      <ol className={styles.endings}>
        {grade.strokes.map(s => {
          const want = s.expected.map(e => ENDINGS[e].jp).join(" / ");
          return <li key={s.index} className={s.right ? styles.endingRight : styles.endingWrong}
            data-read={s.read ? `${s.read.ending} turn=${s.read.turn.toFixed(0)} end=${s.read.endSpeed.toFixed(2)} taper=${s.read.taper?.toFixed(2) ?? "-"}` : "unmatched"}>
            <span className={styles.endingNo}>{s.index + 1}</span>
            <span lang="ja">{want}</span>
            <span>{!s.matched ? "stroke shape or order not matched" : s.right ? "✓" : `you made ${ENDINGS[s.drawn!].jp} (${ENDINGS[s.drawn!].en})`}</span>
          </li>;
        })}
      </ol>
    </div> : <p className={styles.status}>{`Stroke ${Math.min(strokes.length + 1, paths.length)} of ${paths.length}: end it with ${types[strokes.length] ? expectedEndings(types[strokes.length]).map(e => `${ENDINGS[e].jp} (${ENDINGS[e].en})`).join(" or ") : "care"}.`}</p>}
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
    <details className={styles.credit}>
      <summary className="info-toggle" aria-label="About brush practice">i</summary>
      <p>Brush opens when a kanji reaches level 2. Each stroke is checked in this browser: its shape and order, then how it ends. Every right ending earns 5 points; all endings right earns 20 more.</p>
      <p>A stop slows down and stays pressed; a flick turns sharply at the very end; a sweep keeps moving and lightens as it lifts. With a pen, pressure counts too.</p>
      <p>The guide is the kanji in Yuji Syuku, a brush calligraphy typeface: © 2021 The Yuji Project Authors, <a href="/fonts/YujiSyuku-OFL.txt">SIL Open Font License 1.1</a>.</p>
      <p>Stroke paths and stroke types: <a href="https://kanjivg.tagaini.net/">KanjiVG</a>, © 2009–2026 Ulrich Apel, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.</p>
    </details>
  </div>;
}
