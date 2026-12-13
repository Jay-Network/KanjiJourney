"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { authClient, signInConfigured } from "@/lib/auth";

type AuthValue = { user: User | null; loading: boolean; signOut: () => Promise<void> };
const AuthContext = createContext<AuthValue>({ user: null, loading: true, signOut: async () => {} });
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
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

  const signOut = useCallback(async () => {
    await authClient()?.auth.signOut();
    setUser(null);
  }, []);

  return <AuthContext.Provider value={{ user, loading, signOut }}>{children}</AuthContext.Provider>;
}
