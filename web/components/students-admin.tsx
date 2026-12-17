"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { addStudent, listStudents, updateStudent } from "@/lib/cloud";
import { checkDraft, LIMITS, move, organize, signInLine, type Student, type StudentDraft } from "@/lib/students";

// Students on the owner's admin page (Jay 12-16: "add new students, edit their info, and organize them").
// Organize = a group per student plus their order inside it; archive instead of delete (the hub has no delete).

const EMPTY: StudentDraft = { email: "", name: "", group: "", note: "" };
const field = "min-h-11 w-full rounded-sm border border-line bg-card px-3 text-base";
const small = "min-h-11 rounded-sm border border-line px-3 text-sm disabled:opacity-40";

export default function StudentsAdmin() {
  const [students, setStudents] = useState<Student[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<StudentDraft>(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);

  const load = useCallback(async () => {
    const answer = await listStudents();
    if ("error" in answer) setError(answer.error);
    else setStudents(answer.students);
  }, []);
  useEffect(() => {
    let active = true;
    void listStudents().then(answer => {
      if (!active) return;
      if ("error" in answer) setError(answer.error); else setStudents(answer.students);
    });
    return () => { active = false; };
  }, []);

  /** One change at a time; the list is read again after every change. */
  async function act(run: () => Promise<{ error: string } | { students: Student[] }>) {
    setBusy(true);
    setError("");
    const answer = await run();
    if ("error" in answer) setError(answer.error);
    await load();
    setBusy(false);
    return !("error" in answer);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const problem = checkDraft(draft);
    if (problem) { setError(problem); return; }
    if (await act(() => addStudent(draft))) { setDraft(EMPTY); setAdding(false); }
  }

  async function reorder(group: Student[], id: string, step: -1 | 1) {
    const changes = move(group, id, step);
    if (!changes.length) return;
    await act(async () => {
      for (const c of changes) {
        const answer = await updateStudent(c.user_id, { sort_order: c.sort_order });
        if ("error" in answer) return answer;
      }
      return { students: [] };
    });
  }

  const o = organize(students ?? []);
  const active = o.groups.reduce((n, g) => n + g.students.length, 0);

  return <section className="mt-8" aria-labelledby="students-heading">
    <div className="flex items-baseline justify-between gap-3">
      <h2 id="students-heading" className="text-lg font-semibold">Students</h2>
      {students && <span className="text-sm text-muted">{active} active</span>}
    </div>
    <datalist id="student-groups">{o.groupNames.map(g => <option key={g} value={g} />)}</datalist>

    {error && <p role="alert" className="mt-3 text-sm text-accent">{error}</p>}

    {!adding && <button type="button" onClick={() => { setAdding(true); setError(""); }}
      className="mt-3 min-h-11 w-full rounded-sm border border-ink px-4 font-semibold">+ Add a student</button>}
    {adding && <form onSubmit={e => void submit(e)} className="mt-3 space-y-3 border border-line bg-card p-4">
      <Labeled label="Name"><input className={field} value={draft.name} maxLength={LIMITS.name} autoComplete="off"
        onChange={e => setDraft({ ...draft, name: e.target.value })} /></Labeled>
      <Labeled label="Google email"><input className={field} type="email" value={draft.email} maxLength={LIMITS.email} autoComplete="off"
        onChange={e => setDraft({ ...draft, email: e.target.value })} /></Labeled>
      <Labeled label="Group (optional)"><input className={field} list="student-groups" value={draft.group} maxLength={LIMITS.group}
        onChange={e => setDraft({ ...draft, group: e.target.value })} /></Labeled>
      <Labeled label="Note (optional)"><textarea className={`${field} py-2`} rows={2} value={draft.note} maxLength={LIMITS.note}
        onChange={e => setDraft({ ...draft, note: e.target.value })} /></Labeled>
      <p className="text-xs leading-5 text-muted">They sign in with Google using this email. If an account with it already exists, that account is used.</p>
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="min-h-11 flex-1 rounded-sm bg-accent px-4 font-semibold text-paper disabled:opacity-50">Add student</button>
        <button type="button" disabled={busy} onClick={() => { setAdding(false); setDraft(EMPTY); setError(""); }} className={small}>Cancel</button>
      </div>
    </form>}

    {!students && !error && <p className="mt-4 text-sm text-muted">Loading students…</p>}
    {students && !active && !adding && <p className="mt-4 text-sm text-muted">No active students yet.</p>}

    {o.groups.map(group => <div key={group.name} className="mt-5">
      <h3 className="text-sm font-semibold text-muted">{group.name} <span className="font-normal">({group.students.length})</span></h3>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {group.students.map((s, i) => editing === s.user_id
          ? <EditRow key={s.user_id} student={s} busy={busy} onCancel={() => setEditing(null)}
              onSave={async patch => { if (await act(() => updateStudent(s.user_id, patch))) setEditing(null); }} />
          : <li key={s.user_id} className="flex items-center gap-2 py-2">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{s.display_name}</p>
              <p className="truncate text-xs text-muted">{s.email}</p>
              <p className={`text-xs ${s.last_sign_in_at ? "text-muted" : "text-accent"}`}>{signInLine(s)}</p>
              {s.note && <p className="mt-1 text-sm leading-5 text-muted">{s.note}</p>}
            </div>
            <button type="button" className={`${small} w-11 px-0`} disabled={busy || i === 0} aria-label={`Move ${s.display_name} up`}
              onClick={() => void reorder(group.students, s.user_id, -1)}>↑</button>
            <button type="button" className={`${small} w-11 px-0`} disabled={busy || i === group.students.length - 1} aria-label={`Move ${s.display_name} down`}
              onClick={() => void reorder(group.students, s.user_id, 1)}>↓</button>
            <button type="button" className={small} disabled={busy} onClick={() => { setEditing(s.user_id); setError(""); }}>Edit</button>
          </li>)}
      </ul>
    </div>)}

    {o.archived.length > 0 && <details className="mt-5 text-sm">
      <summary className="min-h-11 cursor-pointer py-2 text-muted">Archived ({o.archived.length})</summary>
      <ul className="divide-y divide-line border-y border-line">
        {o.archived.map(s => <li key={s.user_id} className="flex items-center gap-3 py-2">
          <div className="min-w-0 flex-1"><p>{s.display_name}</p><p className="truncate text-xs text-muted">{s.email}</p></div>
          <button type="button" className={small} disabled={busy}
            onClick={() => void act(() => updateStudent(s.user_id, { status: "active" }))}>Restore</button>
        </li>)}
      </ul>
    </details>}
  </section>;
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm"><span className="mb-1 block text-muted">{label}</span>{children}</label>;
}

function EditRow({ student, busy, onSave, onCancel }: {
  student: Student; busy: boolean; onSave: (patch: { display_name?: string; student_group?: string; note?: string; status?: "archived" }) => Promise<void>; onCancel: () => void;
}) {
  const [name, setName] = useState(student.display_name);
  const [group, setGroup] = useState(student.student_group);
  const [note, setNote] = useState(student.note);
  return <li className="space-y-3 bg-card px-3 py-3">
    <p className="truncate text-xs text-muted">{student.email}</p>
    <Labeled label="Name"><input className={field} value={name} maxLength={LIMITS.name} onChange={e => setName(e.target.value)} /></Labeled>
    <Labeled label="Group"><input className={field} list="student-groups" value={group} maxLength={LIMITS.group} onChange={e => setGroup(e.target.value)} /></Labeled>
    <Labeled label="Note"><textarea className={`${field} py-2`} rows={2} value={note} maxLength={LIMITS.note} onChange={e => setNote(e.target.value)} /></Labeled>
    <div className="flex gap-2">
      <button type="button" disabled={busy || !name.trim()} className="min-h-11 flex-1 rounded-sm bg-accent px-4 font-semibold text-paper disabled:opacity-50"
        onClick={() => void onSave({ display_name: name.trim(), student_group: group.trim(), note: note.trim() })}>Save</button>
      <button type="button" disabled={busy} className={small} onClick={onCancel}>Cancel</button>
      <button type="button" disabled={busy} className={`${small} text-accent`} onClick={() => void onSave({ status: "archived" })}>Archive</button>
    </div>
  </li>;
}
