"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function SiteHeader({ version }: { version: string }) {
  const [available, setAvailable] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    async function checkVersion() {
      try {
        const response = await fetch(`/version.json?t=${Date.now()}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) return;
        const latest: { version?: string } = await response.json();
        if (active) setAvailable(Boolean(latest.version && latest.version !== version));
      } catch {
        // An offline check must never interrupt practice or disable Update.
      }
    }
    void checkVersion();
    const timer = window.setInterval(checkVersion, 60_000);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(timer);
    };
  }, [version]);

  async function update() {
    setUpdating(true);
    try {
      if ("serviceWorker" in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((registration) => registration.unregister()));
      }
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
      }
    } finally {
      const url = new URL(window.location.href);
      url.searchParams.set("_update", String(Date.now()));
      window.location.replace(url.href);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/95 text-white backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-2 px-3 sm:px-5">
        <Link href="/" className="inline-flex min-h-11 items-center text-sm font-bold tracking-tight sm:text-base">
          Kanji<span className="text-indigo-400">Journey</span>
        </Link>
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-xs text-slate-400" aria-label={`Version ${version}`}>v{version}</span>
          <button
            type="button"
            onClick={update}
            disabled={updating}
            title={available ? "A newer version is ready" : "Load the newest version; your progress stays saved"}
            className={`min-h-11 rounded-xl border px-3 text-sm font-semibold transition disabled:opacity-60 ${available ? "border-amber-300 bg-amber-300 text-slate-950" : "border-indigo-400/40 bg-indigo-500/15 text-indigo-100 hover:bg-indigo-500/30"}`}
          >
            {updating ? "Updating…" : "⟳ Update"}
          </button>
        </div>
      </div>
    </header>
  );
}
