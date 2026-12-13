"use client";

import { useEffect, useRef, useState } from "react";
import { authClient, googleClientId, signInConfigured } from "@/lib/auth";

type GoogleId = { initialize: (c: Record<string, unknown>) => void; renderButton: (el: HTMLElement, c: Record<string, unknown>) => void };

let gisLoad: Promise<void> | null = null;
function loadGoogle(): Promise<void> {
  gisLoad ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => { gisLoad = null; reject(new Error("Google sign-in could not load")); };
    document.head.appendChild(s);
  });
  return gisLoad;
}

/** Google sign-in, the same popup flow as Books. Renders Google's own button. */
export default function SignInPanel({ onSignedIn }: { onSignedIn?: () => void }) {
  const button = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const done = useRef(onSignedIn);
  useEffect(() => { done.current = onSignedIn; }, [onSignedIn]);

  useEffect(() => {
    if (!signInConfigured()) return;
    let active = true;
    loadGoogle().then(() => {
      const id = (window as unknown as { google?: { accounts?: { id?: GoogleId } } }).google?.accounts?.id;
      if (!active || !id || !button.current) return;
      id.initialize({
        client_id: googleClientId(), ux_mode: "popup", auto_select: false,
        callback: async ({ credential }: { credential: string }) => {
          const result = await authClient()?.auth.signInWithIdToken({ provider: "google", token: credential });
          if (!result || result.error) setError("Sign-in did not finish. Please try again.");
          else done.current?.();
        },
      });
      id.renderButton(button.current, { type: "standard", theme: "outline", size: "large", shape: "rectangular",
        text: "continue_with", width: 280, logo_alignment: "left" });
    }).catch(() => active && setError("Google sign-in could not load. Check the connection and try again."));
    return () => { active = false; };
  }, []);

  if (!signInConfigured()) return <p className="text-sm text-muted">Sign-in is not switched on yet.</p>;
  return <div className="flex flex-col items-center gap-3">
    <div ref={button} className="flex min-h-11 justify-center" />
    {error && <p role="alert" className="text-sm text-accent">{error}</p>}
  </div>;
}
