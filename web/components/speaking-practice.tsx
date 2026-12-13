"use client";

import { useEffect, useRef, useState } from "react";
import { matchesSpokenWord, type ExampleWord } from "@/lib/speaking";
import { loadStoryIndex, storyDestination, type StoryIndex } from "@/lib/stories";
import styles from "./speaking-practice.module.css";

type SpeechResult = { isFinal: boolean; length: number; [index: number]: { transcript: string } };
type Recognition = {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<SpeechResult> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void; abort: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

function recognitionType() {
  const browser = window as SpeechWindow;
  return window.isSecureContext ? browser.SpeechRecognition ?? browser.webkitSpeechRecognition : undefined;
}

export default function SpeakingPractice({ literal, word, onComplete, onClose }: {
  literal: string; word: ExampleWord; onComplete: () => string; onClose: () => void;
}) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [canListen, setCanListen] = useState(false);
  const [status, setStatus] = useState<"idle" | "listening" | "heard" | "retry">("idle");
  const [feedback, setFeedback] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [storyIndex, setStoryIndex] = useState<StoryIndex | null>(null);
  const story = storyDestination(literal, storyIndex);
  const recognition = useRef<Recognition | null>(null);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const deadline = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completed = useRef(false);

  useEffect(() => {
    let active = true;
    loadStoryIndex().then(index => { if (active) setStoryIndex(index); });
    return () => { active = false; };
  }, []);

  function stopListening() {
    if (deadline.current) clearTimeout(deadline.current);
    deadline.current = null;
    const current = recognition.current;
    recognition.current = null;
    if (current) {
      current.onresult = current.onerror = current.onend = null;
      try { current.abort(); } catch { /* Already ended. */ }
    }
  }

  function stopAudio() {
    if (!utterance.current) return;
    utterance.current.onend = utterance.current.onerror = null;
    utterance.current = null;
    window.speechSynthesis.cancel();
  }

  useEffect(() => {
    const synth = window.speechSynthesis;
    function updateAvailability() {
      setVoice(synth?.getVoices().find(v => /^ja(?:[-_]|$)/i.test(v.lang)) ?? null);
      setCanListen(Boolean(recognitionType()));
    }
    function leavePage() {
      if (!document.hidden) return;
      stopListening();
      stopAudio();
      setSpeaking(false);
      setStatus(current => current === "listening" ? "retry" : current);
      setFeedback(current => completed.current ? current : "Paused. Try again when you are ready.");
    }
    updateAvailability();
    synth?.addEventListener("voiceschanged", updateAvailability);
    document.addEventListener("visibilitychange", leavePage);
    return () => {
      synth?.removeEventListener("voiceschanged", updateAvailability);
      document.removeEventListener("visibilitychange", leavePage);
      stopListening();
      stopAudio();
    };
  }, []);

  function hear() {
    if (!voice) return;
    stopListening();
    if (speaking) { stopAudio(); setSpeaking(false); return; }
    if (!completed.current) { setStatus("idle"); setFeedback(""); }
    const speech = new SpeechSynthesisUtterance(word.kanjiForm);
    speech.lang = "ja-JP";
    speech.voice = voice;
    speech.rate = .85;
    utterance.current = speech;
    speech.onend = () => { utterance.current = null; setSpeaking(false); };
    speech.onerror = () => {
      utterance.current = null;
      setSpeaking(false);
      setFeedback("Audio did not play. Try Hear it again.");
    };
    try { window.speechSynthesis.speak(speech); setSpeaking(true); }
    catch { utterance.current = null; setSpeaking(false); setVoice(null); }
  }

  function listen() {
    if (completed.current) return;
    if (recognition.current) {
      stopListening(); setStatus("retry"); setFeedback("Stopped. Try again when you are ready."); return;
    }
    const Constructor = recognitionType();
    if (!Constructor) { setCanListen(false); return; }
    stopAudio();
    setSpeaking(false);
    try {
      const current = new Constructor();
      recognition.current = current;
      current.lang = "ja-JP";
      current.continuous = false;
      current.interimResults = false;
      current.maxAlternatives = 3;
      current.onresult = event => {
        if (recognition.current !== current || completed.current) return;
        const finals = Array.from(event.results).filter(result => result.isFinal);
        if (!finals.length) return;
        const matches = finals.some(result => Array.from({ length: result.length }, (_, i) => result[i].transcript)
          .some(text => matchesSpokenWord(text, word)));
        stopListening();
        if (matches) {
          completed.current = true;
          setStatus("heard");
          setFeedback(`Heard it. ${onComplete()}`);
        } else {
          setStatus("retry"); setFeedback("Try that word once more. You can listen first.");
        }
      };
      current.onerror = event => {
        if (recognition.current !== current) return;
        stopListening();
        const unavailable = ["not-allowed", "service-not-allowed", "language-not-supported", "audio-capture"].includes(event.error);
        if (unavailable) setCanListen(false);
        setStatus("retry");
        setFeedback(unavailable ? "Speaking is not available here. You can listen or read a story."
          : "I did not hear that. Try again when you are ready.");
      };
      current.onend = () => {
        if (recognition.current !== current) return;
        stopListening(); setStatus("retry"); setFeedback("I did not hear that. Try once more.");
      };
      setStatus("listening"); setFeedback("Listening… say the word above.");
      // A short-phrase watchdog also releases the mic when a service sends no end event.
      deadline.current = setTimeout(() => {
        if (recognition.current !== current) return;
        stopListening(); setStatus("retry"); setFeedback("I did not hear that. Try once more.");
      }, 12000);
      current.start();
    } catch {
      stopListening(); setCanListen(false); setStatus("retry");
      setFeedback("Speaking is not available here. You can listen or read a story.");
    }
  }

  return <section className={styles.practice}>
    <button type="button" className={styles.close} aria-label="Back to album" onClick={onClose}>×</button>
    <h2 id="speaking-title" tabIndex={-1}>Say &amp; read {literal}</h2>
    <div className={styles.word}>
      <p className={styles.japanese} lang="ja">{word.kanjiForm}</p>
      <p className={styles.reading} lang="ja">{word.reading}</p>
      <p className={styles.meaning}>{word.meanings[0]}</p>
    </div>
    <div className={styles.controls}>
      {voice && <button type="button" onClick={hear} disabled={status === "listening"}>{speaking ? "Stop audio" : "Hear it"}</button>}
      {canListen && <button type="button" onClick={listen} disabled={speaking || status === "heard"}
        data-heard={status === "heard"} aria-pressed={status === "listening"}>{status === "listening" ? "Stop listening" : status === "heard" ? "Heard it" : "Say it"}</button>}
    </div>
    <p className={styles.feedback} data-heard={status === "heard"} role="status">{feedback || "A word to take into a story."}</p>
    <a className={styles.story} href={story.href} target="_blank" rel="noopener noreferrer">
      <span className={styles.storyLabel}>{story.title ? <>Read it in <span lang="ja">{story.titleRuby
        ? <ruby>{story.title}<rt>{story.titleRuby}</rt></ruby> : story.title}</span></> : "Read a story"} <span aria-hidden="true">↗</span></span>
      {story.page && <span className={styles.storyPage}>page {story.page}</span>}
    </a>
    <details className={styles.info}>
      <summary className="info-toggle" aria-label="About speech and stories">i</summary>
      <p>Your browser may send your voice to its speech service (such as Apple or Google). This site saves no recording or transcript.</p>
      <p>Speech buttons appear when your browser supports them. Read a story opens Books in a new tab.</p>
    </details>
  </section>;
}
