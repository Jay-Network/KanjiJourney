# KanjiJourney web

Guest-first practice site: collect and write kanji, quizzes, flashcards, vocabulary,
kana and radicals.
No account or backend is required. Progress stays in this browser; clearing browser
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
