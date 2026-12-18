"use client";

import { useEffect, useState } from "react";
import { loadPrivateSets, type PrivateSet } from "@/lib/private-sets";
import { useAuth } from "./auth-provider";

// One load per signed-in account per visit, shared by every screen that shows sets (Home, Album, Battle, Review).
const loads = new Map<string, Promise<PrivateSet[] | null>>();

/** This signed-in player's own practice sets; none for a guest. */
export function usePrivateSets(): PrivateSet[] {
  const { user } = useAuth();
  const [sets, setSets] = useState<{ owner: string; sets: PrivateSet[] } | null>(null);
  useEffect(() => {
    if (!user) return;
    let gone = false;
    let load = loads.get(user.id);
    if (!load) { load = loadPrivateSets(); loads.set(user.id, load); }
    void load.then(found => {
      if (found === null) loads.delete(user.id);   // a failed load is tried again on the next screen
      if (!gone) setSets({ owner: user.id, sets: found ?? [] });
    });
    return () => { gone = true; };
  }, [user]);
  // Signed out (or another account): nothing from before is shown.
  return user && sets?.owner === user.id ? sets.sets : [];
}
