"use client";

import { useEffect, useState } from "react";
import { APP } from "@/lib/app";
import { loadPrivateSets } from "@/lib/private-sets";
import { useAuth } from "./auth-provider";

// Jay 12-19 (TutoringJay bot, via tutoringjay:0): "Yes" to a donation link on the websites. One plain link on Home, never on
// a practice, album, battle or reading screen. Never shown to his students (an account with its own practice set): families
// who already pay him are never asked, and a student's parent was told there are no purchases.
const LINK = "https://buy.stripe.com/aFa28teBl2zS2Z8ctC3sI0h";

export default function SupportLink({ className }: { className: string }) {
  const { user, owner, loading } = useAuth();
  const [checked, setChecked] = useState<{ id: string; student: boolean } | null>(null);
  useEffect(() => {
    if (!user || owner) return;
    let gone = false;
    // A load that fails counts as a student: the link stays hidden rather than risk showing it to one.
    void loadPrivateSets().then(found => { if (!gone) setChecked({ id: user.id, student: found === null || found.length > 0 }); });
    return () => { gone = true; };
  }, [user, owner]);
  if (loading) return null;
  if (user && !owner && !(checked?.id === user.id && !checked.student)) return null;
  return <a href={`${LINK}?client_reference_id=${APP === "eigo" ? "eigojourney" : "kanjijourney"}`} target="_blank"
    rel="noopener noreferrer" className={className} data-support>
    Support this project<span className="text-muted" aria-hidden="true">↗</span>
  </a>;
}
