import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";

// Same sign-in as Books (jayhub:80, Books v0.79.83): the JNM Auth Hub on Jay's Mac, reached through
// this site's own /auth/v1 rewrite, and a Google Identity Services popup. Values are build-time
// public settings (the anon key and Google client id are public by design); none live in this repo.
const ANON_KEY = process.env.NEXT_PUBLIC_AUTH_HUB_ANON_KEY ?? "";
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

export const OWNER_EMAIL = "jay@jayismocking.com"; // Jay, 2026-08-16: "admin is jay@jayismocking.com. nothing else."
export const CHAT_URL = "https://jworks-3d.com/?chat=jworks:47"; // jworks:17's admin chat, opened on this app's agent

export const signInConfigured = () => Boolean(ANON_KEY && GOOGLE_CLIENT_ID);
export const googleClientId = () => GOOGLE_CLIENT_ID;
export const isOwner = (user: User | null) => user?.email?.toLowerCase() === OWNER_EMAIL;

let client: SupabaseClient | null = null;
export function authClient(): SupabaseClient | null {
  if (typeof window === "undefined" || !signInConfigured()) return null;
  client ??= createClient(process.env.NEXT_PUBLIC_AUTH_HUB_URL || window.location.origin, ANON_KEY, {
    auth: { flowType: "implicit", persistSession: true, detectSessionInUrl: true, storageKey: "kanjijourney-auth" },
  });
  return client;
}
