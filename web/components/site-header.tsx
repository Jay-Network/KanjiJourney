"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useAuth } from "./auth-provider";
import { signInConfigured } from "@/lib/auth";
import { APP, BRAND } from "@/lib/app";

const LAST_ACCOUNT = "kanjijourney-header-account";
const noSubscribe = () => () => {};
function readLast(): string | null {
  try { return localStorage.getItem(LAST_ACCOUNT); } catch { return null; }
}
function parseLast(raw: string | null): { href: string; label: string } | null {
  try {
    const v = JSON.parse(raw ?? "null") as { href?: unknown; label?: unknown } | null;
    return v && (v.href === "/admin" || v.href === "/sign-in") && ["Admin", "Account", "Sign in"].includes(String(v.label))
      ? { href: v.href, label: String(v.label) } : null;
  } catch { return null; }
}

function AccountLink() {
  const { user, owner, loading } = useAuth();
  // While sign-in is still being checked, show what this browser showed last time, so "Admin" does not vanish for a
  // moment on every reload (jayhub:31, 12-18). It is only a label; the real answer replaces it a moment later.
  const raw = useSyncExternalStore(noSubscribe, readLast, () => null);
  const last = useMemo(() => parseLast(raw), [raw]);
  const href = owner ? "/admin" : "/sign-in";
  const label = owner ? "Admin" : user ? "Account" : "Sign in";
  useEffect(() => {
    if (!loading) try { localStorage.setItem(LAST_ACCOUNT, JSON.stringify({ href, label })); } catch { /* fine */ }
  }, [loading, href, label]);
  if (!signInConfigured()) return null;
  const shown = loading ? last : { href, label };
  if (!shown) return null;
  return <Link href={shown.href} className="inline-flex min-h-11 items-center px-1 text-sm text-muted hover:text-ink">{shown.label}</Link>;
}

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
    <header className="sticky top-0 z-50 border-b border-line bg-paper text-ink ">
      <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-2 px-3 sm:px-5">
        <Link href="/" className="inline-flex min-h-11 items-center text-sm font-bold tracking-tight sm:text-base">
          {BRAND.first}<span className="text-accent">{BRAND.second}</span>
        </Link>
        <div className="flex shrink-0 items-center gap-2">
          <AccountLink />
          {APP === "eigo"
            ? <span className="inline-flex min-h-11 items-center px-1 text-xs text-muted">v{version}</span>
            : <Link href="/updates" className="inline-flex min-h-11 items-center px-1 text-xs text-muted underline-offset-2 hover:text-ink hover:underline"
                aria-label={`Version ${version}, see what's new`} title="What's new">v{version}</Link>}
          <button
            type="button"
            onClick={update}
            disabled={updating}
            title={available ? "A newer version is ready" : "Load the newest version; your progress stays saved"}
            className={`min-h-11 rounded-sm border px-3 text-sm font-semibold transition disabled:opacity-60 ${available ? "border-accent bg-accent text-paper" : "border-accent bg-wash text-accent hover:bg-wash"}`}
          >
            {updating ? "Updating…" : "⟳ Update"}
          </button>
        </div>
      </div>
    </header>
  );
}
