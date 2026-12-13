export const STORY_INDEX_URL = "https://books.jayismocking.com/data/kanji-stories.json";
export const STORY_SHELF_URL = "https://books.jayismocking.com/?library=aozora&level=intermediate";
const CACHE_MS = 60 * 60 * 1000;

export type StoryIndex = {
  link: string;
  stories: { bookId: string; title: string; titleRuby?: string }[];
  kanji: Record<string, { bookId: string; page: number }[]>;
};
export type StoryDestination = { href: string; title?: string; titleRuby?: string; page?: number };

function isIndex(value: unknown): value is StoryIndex {
  if (!value || typeof value !== "object") return false;
  const index = value as StoryIndex;
  return typeof index.link === "string" && Array.isArray(index.stories) &&
    !!index.kanji && typeof index.kanji === "object" && !Array.isArray(index.kanji);
}

export function storyDestination(literal: string, index: StoryIndex | null): StoryDestination {
  const fallback = { href: STORY_SHELF_URL };
  const entries = index?.kanji[literal];
  const entry = Array.isArray(entries) ? entries[0] : undefined;
  if (!index || !entry || typeof entry.bookId !== "string" ||
    !Number.isSafeInteger(entry.page) || entry.page < 1) return fallback;
  const story = index.stories.find(s => s?.bookId === entry.bookId);
  if (!story || typeof story.title !== "string" || !story.title.trim() ||
    !index.link.includes("{bookId}") || !index.link.includes("{page}")) return fallback;
  try {
    const href = new URL(index.link.replace(/\{bookId\}/g, encodeURIComponent(entry.bookId))
      .replace(/\{page\}/g, String(entry.page)));
    if (href.origin !== "https://books.jayismocking.com") return fallback;
    return { href: href.href, title: story.title, page: entry.page,
      titleRuby: typeof story.titleRuby === "string" ? story.titleRuby : undefined };
  } catch { return fallback; }
}

// Lazy and shared across panel mounts. The browser also honors Books' HTTP cache.
export function createStoryIndexLoader(fetcher: typeof fetch = fetch,
  now: () => number = Date.now, timeoutMs = 4000) {
  let cached: StoryIndex | null = null;
  let expiresAt = 0;
  let pending: Promise<StoryIndex | null> | null = null;
  return function load(): Promise<StoryIndex | null> {
    if (cached && now() < expiresAt) return Promise.resolve(cached);
    if (pending) return pending;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    const timeout = new Promise<null>(resolve => {
      timer = setTimeout(() => { controller.abort(); resolve(null); }, timeoutMs);
    });
    const request = Promise.resolve().then(() => fetcher(STORY_INDEX_URL, {
      signal: controller.signal, cache: "default", credentials: "omit",
    })).then(response => response.ok ? response.json() : null)
      .then(value => isIndex(value) ? value : null).catch(() => null);
    pending = Promise.race([request, timeout]).then(index => {
      if (index) { cached = index; expiresAt = now() + CACHE_MS; }
      return index;
    }).finally(() => { clearTimeout(timer); pending = null; });
    return pending;
  };
}

export const loadStoryIndex = createStoryIndexLoader();
