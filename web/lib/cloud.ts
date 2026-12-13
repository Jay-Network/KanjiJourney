import { authClient } from "./auth";
import { blobFromStorage, mergeBlobs, readBlob, writeBlobToStorage } from "./album-sync";

// The three Auth Hub tables (jayhub-mac:110's 001_kanji_tables.sql, live 12-13). Row-level security does the
// gating: a player reads and writes only their own album; todos and test results answer only to the owner's email.
export const SYNCED_EVENT = "kanjijourney:album-synced";

export type DbTodo = { id: number; text: string; status: "open" | "done"; created_at: string };
export type DbResult = { item: string; result: "works" | "doesnt"; note: string | null; created_at: string };

async function session() {
  const client = authClient();
  if (!client) return null;
  const { data } = await client.auth.getSession();
  const user = data.session?.user;
  return user ? { client, userId: user.id } : null;
}

let running: Promise<void> | null = null;
let again = false;

/** Pulls this player's album, merges it with this phone's, saves both. Quiet when signed out or offline. */
export function syncAlbum(): Promise<void> {
  if (running) { again = true; return running; }
  running = (async () => {
    try {
      const s = await session();
      if (!s) return;
      const { data, error } = await s.client.from("kanji_progress").select("album").eq("user_id", s.userId).maybeSingle();
      if (error) return;
      const local = blobFromStorage(localStorage);
      const merged = data ? mergeBlobs(readBlob(data.album), local) : local;
      if (writeBlobToStorage(merged, localStorage).length) window.dispatchEvent(new Event(SYNCED_EVENT));
      await s.client.from("kanji_progress")
        .upsert({ user_id: s.userId, album: merged, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
    } catch { /* the album keeps working on this phone */ }
  })().finally(() => {
    running = null;
    if (again) { again = false; void syncAlbum(); }
  });
  return running;
}

let timer: ReturnType<typeof setTimeout> | undefined;
/** After a save: send the album a moment later, once, however many saves came in between. */
export function queueAlbumSync() {
  clearTimeout(timer);
  timer = setTimeout(() => void syncAlbum(), 2000);
}

export async function listTodos(): Promise<DbTodo[] | null> {
  const s = await session();
  if (!s) return null;
  const { data, error } = await s.client.from("kanji_todos").select("id,text,status,created_at").order("created_at", { ascending: false }).limit(200);
  return error ? null : (data as DbTodo[]);
}

export async function addTodo(text: string): Promise<boolean> {
  const s = await session();
  if (!s) return false;
  return !(await s.client.from("kanji_todos").insert({ text: text.slice(0, 500) })).error;
}

export async function setTodoStatus(id: number, status: DbTodo["status"]): Promise<boolean> {
  const s = await session();
  if (!s) return false;
  return !(await s.client.from("kanji_todos").update({ status }).eq("id", id)).error;
}

export async function listResults(): Promise<DbResult[] | null> {
  const s = await session();
  if (!s) return null;
  const { data, error } = await s.client.from("kanji_test_results").select("item,result,note,created_at").order("created_at", { ascending: false }).limit(200);
  return error ? null : (data as DbResult[]);
}

export async function addResult(item: string, result: DbResult["result"]): Promise<boolean> {
  const s = await session();
  if (!s) return false;
  return !(await s.client.from("kanji_test_results").insert({ item: item.slice(0, 100), result })).error;
}
