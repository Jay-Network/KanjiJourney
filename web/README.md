# KanjiJourney web

Guest-first practice site: collect and write kanji, quizzes, flashcards, vocabulary,
kana and radicals.
No account is required. Core practice works without a model backend. Progress stays in this browser; clearing browser
storage removes it. Writing checks stroke order, direction and rough shape locally,
using KanjiVG paths, and awards +20 XP per completed character.

## Run and check

Use Node.js 22 and the committed npm lockfile.

```sh
npm ci
npm test
npm run lint
npm run build
npm start
```

The build creates `.next/standalone/server.js`. A standalone deployment also needs
`.next/static`, `public`, `data` and `VERSION` beside the server. The Dockerfile
copies these and runs as the unprivileged `node` user on port 3000.

## Release

Bump `web/VERSION`, the package version and `web/CHANGELOG.md` before a rebuild.
The shared header shows `web/VERSION` on every page. `/version.json` is uncached;
the header checks every minute. Update clears service-worker caches and reloads
the current page while preserving browser-local quiz progress.

The deployment owner builds an immutable reviewed commit, retains the preceding
image for rollback, and adds the HTTPS host route. Acceptance is a complete quiz
round in a fresh browser at 390 px, a viewed screenshot, working header controls
on all routes, and a matching version response on the public hostname.

Learning data is copied from the existing KanjiJourney web demo. Japanese content
changes require the JDialogs lane's review.

## Free-hand tips (optional server configuration)

A guided attempt with no corrections unlocks free hand for that kanji. A score of
80 or more awards 30 XP with the existing growth wording. Grading and drawing stay
in the browser. Only the kanji and typed findings enter `POST /api/tip`; arbitrary
prose and drawing data are refused. Fixed tips appear immediately.

The deployment owner may set these **server-only** runtime variables:

- `KANJI_TIP_MODEL_URL`: the engine owner's full Ollama `/api/chat` URL.
- `KANJI_TIP_MODEL_NAME`: the engine owner's model name.
- `KANJI_TIP_IP_HEADER`: only a header the reverse proxy **overwrites** with the
  caller's IP. Without that verified contract, all requests share one bucket.
- `KANJI_TIP_CLASS_STATUS_FILE`: registry-owned status JSON, mounted read-only.
  Only `class: "kanji-tip"`, `live: true` and a timestamp less than seven days old
  enable accepted model wording. Missing, invalid, future or stale records keep
  template tips. The site never writes or promotes this status.
- `KANJI_TIP_SHADOW_DIR`: optional pre-created writable HDD mount for independent
  blind labels. Accepted, checked wording and structured findings are stored as
  dated JSONL, at most 1 MiB/day. No drawing, IP or visitor prose is recorded.
  The storage owner handles retention; normal application logs hold only counts.

Run **one Next process/replica**: in-memory caps allow five requests/IP/minute,
120 model calls/hour and one call at a time. Generation aborts after eight seconds;
model failure, refusal and overload retain the template. Scaling requires a shared
limiter first. The browser also checks every returned tip before display.
