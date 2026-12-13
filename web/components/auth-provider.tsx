"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { authClient, isOwner, signInConfigured } from "@/lib/auth";

type AuthValue = { user: User | null; owner: boolean; loading: boolean; signOut: () => Promise<void> };
const AuthContext = createContext<AuthValue>({ user: null, owner: false, loading: true, signOut: async () => {} });
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Owner addresses other than the public business one live only in the Auth Hub (kanji_is_owner()).
  const [hubOwner, setHubOwner] = useState<{ id: string; owner: boolean } | null>(null);
  // Sign-in settings are build-time constants, so server and browser agree on the first render.
  const [loading, setLoading] = useState(signInConfigured());

  useEffect(() => {
    const client = authClient();
    if (!client) return;
    client.auth.getSession().then(({ data: { session } }) => { setUser(session?.user ?? null); setLoading(false); })
      .catch(() => setLoading(false));
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => subscription.unsubscribe();
  }, []);

  const userId = user?.id;
  const knownOwner = isOwner(user);
  useEffect(() => {
    const client = authClient();
    if (!client || !userId || knownOwner) return;
    let active = true;
    client.rpc("kanji_is_owner").then(({ data, error }) => {
      if (active) setHubOwner({ id: userId, owner: !error && data === true });
    });
    return () => { active = false; };
  }, [userId, knownOwner]);

  const signOut = useCallback(async () => {
    await authClient()?.auth.signOut();
    setUser(null);
  }, []);

  const owner = knownOwner || Boolean(userId && hubOwner && hubOwner.id === userId && hubOwner.owner);
  // Still asking the Hub: count as loading, so the admin page does not flash "for the site owner" first.
  const checking = Boolean(userId) && !knownOwner && hubOwner?.id !== userId;
  return <AuthContext.Provider value={{ user, owner, loading: loading || checking, signOut }}>{children}</AuthContext.Provider>;
}
