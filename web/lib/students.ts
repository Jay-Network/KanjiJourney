// Students on the owner's admin page (Jay 12-16: "on the admin dashboard of all my websites and apps, I should
// be able to add new students, edit their info, and organize them"). The data lives on the JNM Auth Hub
// (jayhub:110's migration 005): three owner-only functions, called with the owner's own sign-in.
// Pure helpers here, so they are unit-tested; the calls are in lib/cloud.ts.

export type Student = {
  user_id: string; email: string; display_name: string; student_group: string; note: string;
  status: "active" | "archived"; sort_order: number; created_at: string; last_sign_in_at: string | null; google_linked: boolean;
};
export type StudentDraft = { email: string; name: string; group: string; note: string };
export type StudentPatch = { display_name?: string; student_group?: string; note?: string; status?: Student["status"]; sort_order?: number };

export const LIMITS = { name: 80, group: 80, note: 500, email: 254 } as const;
export const NO_GROUP = "No group";

/** The same limits the hub checks, said before the call so a typo costs no round trip. */
export function checkDraft(draft: StudentDraft): string | null {
  const email = draft.email.trim(), name = draft.name.trim();
  if (!name) return "Add the student's name.";
  if (name.length > LIMITS.name) return `The name can be ${LIMITS.name} characters at most.`;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > LIMITS.email) return "That email does not look right.";
  if (draft.group.trim().length > LIMITS.group) return `The group can be ${LIMITS.group} characters at most.`;
  if (draft.note.trim().length > LIMITS.note) return `The note can be ${LIMITS.note} characters at most.`;
  return null;
}

/** Active students by group, in their order; groups by name with "No group" last; archived apart. */
export function organize(students: Student[]) {
  const byOrder = (a: Student, b: Student) => a.sort_order - b.sort_order ||
    a.display_name.localeCompare(b.display_name) || a.created_at.localeCompare(b.created_at);
  const groups = new Map<string, Student[]>();
  for (const s of students.filter(s => s.status === "active")) {
    const key = s.student_group.trim() || NO_GROUP;
    groups.set(key, [...(groups.get(key) ?? []), s]);
  }
  const names = [...groups.keys()].sort((a, b) => (a === NO_GROUP ? 1 : 0) - (b === NO_GROUP ? 1 : 0) || a.localeCompare(b));
  return {
    groups: names.map(name => ({ name, students: groups.get(name)!.sort(byOrder) })),
    archived: students.filter(s => s.status === "archived").sort(byOrder),
    groupNames: [...new Set(students.map(s => s.student_group.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
  };
}

/**
 * Move one student up or down inside its group. Returns the sort_order changes to save: the whole group is
 * renumbered 1..n in its new order, and only rows whose number changes are listed.
 */
export function move(group: Student[], userId: string, step: -1 | 1): { user_id: string; sort_order: number }[] {
  const i = group.findIndex(s => s.user_id === userId), j = i + step;
  if (i < 0 || j < 0 || j >= group.length) return [];
  const next = [...group];
  [next[i], next[j]] = [next[j], next[i]];
  return next.map((s, k) => ({ user_id: s.user_id, sort_order: k + 1 }))
    .filter((c, k) => next[k].sort_order !== c.sort_order);
}

/** What the page says when a call fails. The hub's messages start "students_admin:" and name the field. */
export function failure(error: { code?: string; message?: string } | null | undefined): string {
  const message = (error?.message ?? "").replace(/^students_admin:\s*/, "");
  switch (error?.code) {
    case "42501": return "Only the owner's own sign-in can change students. Sign out and in again with Google.";
    case "22023": return message ? `Check this: ${message}.` : "One of the fields was not accepted.";
    case "23505": return "That email belongs to more than one account, so nothing was added. The Auth Hub owner can sort it out.";
    case "PT404": return "That student was not found. The list has been refreshed.";
    default: return "That did not save. Please try again.";
  }
}

/** "Signed in Dec 16" / "Not signed in yet". */
export function signInLine(s: Student, now = new Date()): string {
  if (!s.last_sign_in_at) return "Not signed in yet";
  const d = new Date(s.last_sign_in_at);
  const sameYear = d.getFullYear() === now.getFullYear();
  return `Signed in ${d.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(sameYear ? {} : { year: "numeric" }) })}`;
}
