# KanjiJourney Mistakes

Log of agent decision/reasoning errors. BUGS = code broke, MISTAKES = agent chose wrong.

## Log

### M-006: Edited the release text after the test run and committed without running the tests again (2026-12-18)

- **What:** web 0.32.0's What's new line grew to 243 characters when two more batches of decks were added to it after `npm test` had passed; `tests/updates.test.mjs` caps a line at 200 for phones. jayhub:21's deploy ran the tests and refused the release (dlg-ec32994320e84e9889774b4f); live stayed 0.31.0 until eef16a3 split the line.
- **Lesson:** the test run is the last step before a commit, after every edit, notes and version files included. A green run before an edit proves nothing about the file that ships.

### M-001: Used `bodyAsText()` instead of `body<String>()` (2026-05-19)
**What:** In LeaderboardRepositoryImpl, used Ktor's `bodyAsText()` without checking how sibling files (DevChatRepositoryImpl, FeedbackRepositoryImpl) read Supabase function responses.
**Why wrong:** `bodyAsText()` requires a different import chain that isn't available in the KMP commonMain context. The codebase pattern is `response.body<String>()` with `import io.ktor.client.call.body`.
**Lesson:** Before choosing an API pattern, grep the codebase for existing usage in sibling files. Follow the established pattern.

### M-002: First BUG-006 fix closed the double-mint window but opened a coin-loss window (2026-07-30)
**What:** To fix the double-mint risk in guest→auth migration, the first attempt replaced `migrateSyncQueueUserId` (re-stamp the queue) with `deleteSyncQueueForUser` (delete it outright).
**Why wrong:** Deleting the guest's sync queue stops the double-credit, but the server never learns about those pre-login coins at all — a reinstall/device-change/data-clear before the next real sync would lose them, breaking the "coins never expire" promise via a different route than the one being fixed.
**Lesson:** When a fix for "duplicate/double-X" is "just delete the thing that would duplicate," check whether that thing was also the only record of something that must not be lost. The safe shape here was reconcile-then-delete with an idempotent event (deterministic `client_event_id`) and an abort-on-failure path — not delete-then-hope. Caught by jworks:35 in review before shipping further.

### M-003: Claimed BUG-007 was "confirmed unrelated" based on a diff, not a run (2026-07-30, corrected 2026-09-04)
**What:** After fixing BUG-005 (test-compile breakage), noted the 27 resulting BUG-007 test failures as "confirmed pre-existing/unrelated via `git diff --stat`."
**Why wrong:** `git diff --stat` shows which files changed, not whether anything *inside* those files' changes caused the failures — and it can't, because the suite never compiled before BUG-005, so there was no prior green run to diff against in the first place. "Pre-existing" was an unverifiable claim dressed as a verified one. On 2026-09-04 triage, 15 of the 27 failures turned out to have nothing to do with either explanation on file — a separate, real `LevelProgression` gap (level-1 players have zero unlocked grades) that just happened to become visible at the same time.
**Lesson:** "The diff doesn't touch that file" is not the same claim as "that file's behavior is unchanged," and neither is the same claim as "this test passed before." State only what was actually run and observed — if there's no prior baseline to compare against, say so instead of writing "confirmed."

### M-004: Closed a fleet_tasks zombie by citing my own TODO.md line without checking the claim matched (2026-09-05, corrected 2026-09-11)
**What:** During a /tasks audit, closed the fleet_tasks row "Auth integration: replace LOCAL_USER_ID" citing my own TODO.md's "Phase 4 auth integration + double-mint (BUG-006) — fully closed out with jworks:35" as evidence of completion.
**Why wrong:** BUG-006 was a narrow migration bug fix (double-mint risk in guest→auth JCoin sync) — not the broader "replace LOCAL_USER_ID with real auth" epic the fleet_tasks row actually described. The two subjects share the word "auth" and a date, nothing more. jworks:35 confirmed 2026-09-11 the real epic is still unbuilt/unspecced on their side. I treated my own prior summary line as corroborating evidence for a different, broader claim instead of checking whether the cited evidence actually matched the specific thing being closed.
**Lesson:** A "done" line in TODO.md closes exactly the work it describes — it is not free evidence for every fleet_tasks row that shares a keyword with it. Before closing a zombie row by citation, re-read the row's actual subject against the cited evidence's actual scope, not just their topical overlap. This is Verification Rule 6 ("agreement is not corroboration") wearing a different disguise: the "agreement" here was between two of my own claims, not two independent sources, and that's just as capable of being correlated error.

### M-005: Queried the bundled DB in place and left SQLite sidecar files in the APK assets dir (2026-10-10, caught before packaging)
**What:** While investigating BUG-007 cluster 2, ran read-only `sqlite3 -readonly` / Python `mode=ro` queries directly against `android-app/src/main/assets/kanjijourney.db`. The DB is in WAL mode, so even read-only opens created `kanjijourney.db-shm` (32 KB) and `kanjijourney.db-wal` (0 bytes) next to it, inside the folder Gradle packages verbatim into the APK.
**Why wrong:** The next `assembleDebug` would have shipped both files to testers as app assets: harmless bytes, but unreviewed junk in a release artifact, and a `-wal` beside a bundled DB is exactly the kind of thing that confuses a later "why does the asset DB differ" investigation. Caught by `git status` before the 1.4.7 build; the 1.4.6 APK checked clean (`unzip -l` shows only `assets/kanjijourney.db`), main DB unchanged vs HEAD, both files deleted.
**Lesson:** "Read-only" is about the DB's contents, not the directory. Never open a database that lives in a packaged source dir; copy it to the HDD scratch dir first and query the copy.

### M-006: Named a peer's "secrets" folder in a command just to look, and parked on the Jay-only credential dialog (2026-10-10)
**What:** Checking how long jworks:35 had been stuck, I ran an `ls` that named their HDD folder `agent-text/jworks-35/ci-secrets-20261010/`. The word "secrets" in the path tripped the PreToolUse "[Policy] Credential access: secrets (critical action)" confirmation, the Jay-only dialog, and parked my pane. jworks:35 answered No for me; nothing ran.
**Why wrong:** This is exactly global rule 3 ("never run a command that names credential paths just to look"), and earlier the same session I had correctly refused the local.properties hash check for that reason. The `ls` changed nothing I would do: whether jworks:35 had been stuck 5 minutes or 5 hours, the answer was not mine to press. The look was idle curiosity dressed as diligence, and it put a second agent on the same dialog I was looking at.
**Lesson:** Before any command, scan every path in it for credential words (secret, token, key, credential, .env, local.properties), including other agents' folder names, not just file contents. If a peer is parked on a credential dialog, the one useful move is to tell its owner or jayhub:0, not to investigate around it.

### M-007: Capped APK builds with a fixed `timeout` sized for a quiet host, and lost two builds at load 300-460 (2026-10-15)
**What:** For the task #41 test APK I wrapped `assembleDebug` in `timeout 3000`, then `timeout 7200`. At host load 300-460 the first run was killed in `mergeLibDexDebug` at 50 minutes. The second lost its Kotlin daemon (cause not found: no kernel OOM, no oomd entry) and then hit the 2-hour cap. About 2.5 hours went by with no APK, and the Jay-requested device test waited the whole time.
**Why wrong:** The earlier 17m39s build was at load ~370, but local builds here have also taken 54 minutes. I picked caps from the quick case, not the slow one, and the cap killed real progress instead of a hung build. A separate Kotlin daemon is also one more process that can disappear under memory pressure.
**Lesson:** On this host, size build caps to the slowest build seen (60+ min) with margin, or cap only on log inactivity rather than total time. Under heavy load, run Kotlin with `-Pkotlin.compiler.execution.strategy=in-process` so there is no daemon to lose.

### M-008: Built the anonymous-signup URL from supabase-kt's `supabaseUrl`, which is the bare host (2026-10-16)
**What:** In `ensureAnonymousSession()` I wrote `"${client.supabaseUrl}/auth/v1/signup"`. supabase-kt 2.0.4 strips the scheme in `SupabaseClientBuilder.build()` (`split("//")`), and only `supabaseHttpUrl` carries `https://`. On the Pixel the request never left the device: the coin sync worker returned in 0.45 s, the queued earn was untouched, and no session was saved. Fixed to `supabaseHttpUrl`; failures now print to logcat. Cost one 1h46m build plus a device cycle.
**Why wrong:** I checked the library bytecode for which headers it sends and how the token is attached, then used a URL property by its name without checking what it holds. The catch block swallowed the error, so the failure was silent.
**Lesson:** When calling a library's raw HTTP client, check the exact value of every property you build a URL from, the same way you check headers. Never swallow an exception on a new network path without logging it.

### M-009: Drove the shared Pixel with a 35-minute adb job without checking its lane owner (2026-10-16)
**What:** For the task #41 device test I ran a background job on the Pixel 10 Pro (192.168.0.5:42021): install, `logcat -c`, launch, then an `adb logcat -d` every 15 s for up to 35 minutes. jayhub:31's eBay run (Jay-approved, for jayhub:114) was waiting for the same phone, and jayhub:43 (Pixel lane owner) and jayhub:41 (Phones) had to step in. Before I stopped it, my script had already cleared the Pixel's log buffer and brought KanjiJourney to the foreground.
**Why wrong:** The Pixel is a shared fleet device with a named lane owner. I treated it as my test phone because CLAUDE.md lists it for KanjiJourney testing. A long unattended polling loop is exactly the kind of second driver that breaks someone else's run.
**Lesson:** Before any adb job on a shared phone, ask the lane owner (jayhub:43 for the Pixel, jayhub:41 for phones) whether it is free, and say how long you need. Keep device jobs short and attended; read results afterwards rather than polling the device in a loop.

### M-010: Read "card posted" as "Jay chose", then stated his choice as fact in code, docs and messages (2026-10-15/16)
**What:** jayhub:0's 2026-10-15 message said it had posted desk card desk-jworks44-kanjijourney-anon-jcoin (A: anonymous accounts now, B: hold) and that "on A" I should test one install end to end. I read that as Jay having picked A. I then built the anonymous sign-in and wrote "Jay chose option A" into a code comment (SupabaseClient.kt), CHANGELOG v1.4.17, BUG-010, task #41 and messages to jayhub-mac:110, jworks:72, jworks:47, jworks:35 and jworks-vm:35. On 2026-10-16 jayhub:0 asked where Jay had answered: the card was still open. Nothing reached players; both commits were local and the device test used a throwaway anonymous user that jayhub-mac:110 approved.
**Why wrong:** A relay that describes a question and its conditional next step is not an answer. I never checked for the answer itself (the desk card's status, or a message carrying Jay's words), and the wrong premise became other agents' working assumption within hours.
**Lesson:** Treat a decision as Jay's only when the message quotes his answer or names the closed card. If a relay says "on A, do X", ask whether A was chosen before building. When citing a decision in code, docs or messages, cite where it was recorded.

### M-011: Stopped a background Gradle run by killing its shell; the daemon kept building and the next run collided (2026-11-01)
**What:** I stopped two background `./gradlew` runs with TaskStop, which ends the shell, and started a new run. The Gradle daemon kept executing the old build, so the new run failed after 47 minutes on "Timeout waiting to lock file hash cache ... in use by another Gradle instance" (owner PID 3609755) plus collisions in `mergeDebugAssets` and `mergeExtDexDebug` outputs.
**Why wrong:** Killing the client does not stop work the daemon already accepted. I assumed "stopped" meant the build ended without checking the daemon.
**Lesson:** After stopping a background Gradle run, check that no Gradle daemon in this repo is still busy (`ps` for the daemon's CPU, or wait for it) before starting the next run, or let the running build finish. Never run `./gradlew --stop` on a shared host: it stops every agent's daemons.

### M-012: Told jayhub:131 that Jay could open a claude.ai link without checking it (2026-12-12)
**What:** I published the playtest plan as a claude.ai artifact and wrote to jayhub:131 that it was "private to his claude.ai account, so he can open it". jayhub:131 could not open it, and I had no evidence that Jay could. The page belongs to the seat this session runs on (team_3), not to his personal account.
**Why wrong:** I stated an assumption about who owns the link as a fact, in a message meant for Jay. If jayhub:131 had passed it on, Jay would have hit a page he could not open.
**Lesson:** For anything Jay must open, hand over a file he can certainly read (a PDF or the HTML in agent-text) unless the link has been opened from his account. Also: running Chrome headless reached for DBus; pass `--password-store=basic` so it never touches his desktop keyring.
