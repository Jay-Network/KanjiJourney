"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "./auth-provider";
import SignInPanel from "./sign-in-panel";
import { isOwner } from "@/lib/auth";

export default function SignInView() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  return <main className="flex-1 bg-paper text-ink">
    <div className="mx-auto max-w-md px-5 py-10 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">{user ? "You are signed in" : "Sign in"}</h1>
      {loading ? <p className="mt-6 text-sm text-muted">…</p> : user ? <>
        <p className="mt-3 text-sm text-muted">{user.email}</p>
        {isOwner(user) && <Link href="/admin" className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-sm bg-accent px-4 font-semibold text-paper">Open the admin page</Link>}
        <Link href="/album" className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-sm border border-line px-4">My kanji album</Link>
        <button type="button" onClick={() => void signOut()} className="mt-3 min-h-11 w-full text-sm text-muted hover:text-ink">Sign out</button>
      </> : <>
        <p className="mt-3 mb-6 text-sm text-muted">No account is needed to play.</p>
        <SignInPanel onSignedIn={() => router.push("/admin")} />
      </>}
      <details className="mt-8 text-left text-xs text-muted">
        <summary className="info-toggle mx-auto flex min-h-11 w-11 items-center justify-center list-none [&::-webkit-details-marker]:hidden" aria-label="About signing in">i</summary>
        <p className="mt-2 leading-6">Sign-in uses Google, the same as TutoringJay Books. Signed in, your album follows you to every phone you sign in on; without signing in it stays on this phone.</p>
      </details>
    </div>
  </main>;
}
