# KanjiJourney Changelog

## 1.4.158 — 2026-12-19

- Web 0.38.1: Brush finger and mouse sweeps thin out at the end instead of ending in a full-width dot. EigoJourney 0.3.3 same build. Android and iPad unchanged.

## 1.4.157 — 2026-12-19

- Web 0.38.0: Brush draws with the iPad app's brush ink, and reads pen endings with the iPad's StrokeEndingDetector (finger and mouse keep the website's reader). EigoJourney 0.3.2 same build. Android and iPad unchanged.

## 1.4.156 — 2026-12-19

- Web 0.37.0 and EigoJourney 0.3.1: a Community card on Jay's admin page (sign-ins this week, battles between players, word battles, friend links), counted by the hub (013). Android and iPad unchanged.

## 1.4.155 — 2026-12-19

- iPad and iPhone: Settings > Admin > Students opens the website's Students section (kanji.tutoringjay.com/admin), where Jay adds, edits and organizes students (Jay 12-16: "on the admin dashboard of all my websites and apps, I should be able to add new students, edit their info, and organize them"; via jworks:20 dlg-6ffcecbe). Shown only to the owner's own addresses (isAdmin). Same as Android 1.4.153's Students row. Web unchanged.

## 1.4.154 — 2026-12-19

- Web 0.36.0 and EigoJourney 0.3.0: battle a friend on a word deck (tutoringjay:0 dlg-2e0966ed). Signed in, Battle a friend on a deck; the friend presses Word battle on their Friends page; the hub (012, applied by jayhub:110) keeps it as a real-player match of kind 'word'; the winner's words go up a level. Android and iPad unchanged.

## 1.4.153 — 2026-12-19

- Android: Settings > Admin (shown only to the admin account) has a "Students" row that opens https://kanji.tutoringjay.com/admin, where he adds a student, edits one and puts them in groups (Jay 12-16 15:30 via the TutoringJay bot: "on the admin dashboard of all my websites and apps, I should be able to add new students, edit their info, and organize them"; jworks:20 #972). One student list for web, Android and iPad.

## 1.4.152 — 2026-12-19

- Web 0.35.1 and EigoJourney 0.2.1: EigoJourney's word battle in JDialogs' Japanese; its Again and Got it buttons no longer wrap; /admin names the right app; the header account link stays put on reload. Android and iPad unchanged.

## 1.4.151 — 2026-12-19

- Web 0.35.0 and EigoJourney 0.2.0: word battles on every word deck; win, and every word in your deck goes up a level (Jay 12-19 00:03: "Let words level up when battle is won"). Android and iPad unchanged.

## 1.4.150 — 2026-12-19

- Web 0.34.0 and EigoJourney 0.1.3: a Support this project link at the end of Home's More from Jay row (Jay's "Yes" 12-19), hidden for his students. Android and iPad unchanged.

## 1.4.149 — 2026-12-19

- Web 0.33.0: levels sit in one row of closed dropdowns (School grade, Practice sets, JLPT) on Album, Battle, Quiz and Browse, and deck groups open from closed rows (Jay 12-19 00:28: "Don't clutter the UI, especially the top"); the Brush guide is the kanji as a brush calligrapher wrote it (Yuji Syuku, 楷書, SIL OFL), with tapered はらい, stopped とめ and flicked はね; Home links EigoJourney in More from Jay. EigoJourney 0.1.2: English A2 (1,980 everyday words) and the same tidier top. Android and iPad unchanged.

## 1.4.148 — 2026-12-19

- Android: KanjiJourney is free for everyone (Jay 12-19 00:23, his answer "1" to "free for everyone, with no Premium?", asked by tutoringjay:0). Every mode is open: Writing, Vocabulary, Camera, all grades, unlimited questions (one wrapper, di/AllModesOpen.kt, that every premium check reads; admins still read Admin and the Settings "view as" choice still wins). The Subscription page now only says "Every mode is open.", and the sign-in screen no longer mentions Premium. Same as the iPad since 1.4.138.

## 1.4.147 — 2026-12-18

- Android: the new app icon 旅路 (tabiji), from jworks:81's kit approved by Jay 12-18 20:50, as an adaptive icon (the kit's blue gradient behind white 旅路 sized to Android's safe circle, plus a themed monochrome layer). The old orange "+" icon is replaced.
- Android: no button leads to portal.tutoringjay.com any more, which answers 404 on every page (tutoringjay:0 12-18 22:29). The Subscription screen says "Premium is not on sale right now." instead of the Upgrade and Manage buttons, the Home "Upgrade to Premium $4.99/mo" banner is gone, and Study's locked-mode line no longer links. The free plan is unchanged until Jay decides on free-for-everyone. Built and tested in CI; not yet seen on a device.

## 1.4.146 — 2026-12-18

- Web 0.32.2: three more word decks checked by JDialogs (Japanese language terms 129, Biology 150, 3D modeling 141); EigoJourney 0.1.1: English A1 (1,000 everyday words, jworks:45's list with JDialogs' Japanese) and the same three decks. Android and iPad unchanged.

## 1.4.145 — 2026-12-18

- EigoJourney web 0.1.0 (eigo.tutoringjay.com, Jay 12-18 20:2x "Create eigo.tutoringjay.com"): the KanjiJourney web engine built with NEXT_PUBLIC_APP=eigo and VERSION_FILE=EIGO_VERSION: English words for Japanese speakers, the eleven JDialogs-checked word decks turned around (Japanese first), JDialogs' Japanese interface text with the English under it, the same Google sign-in, game name and friends, version and Update in the header (web/EIGO_CHANGELOG.md). The KanjiJourney site looks the same (no version change there).

## 1.4.144 — 2026-12-18

- Web 0.32.1: the 旅路 (tabiji) app icon on kanji.tutoringjay.com (home-screen icon, favicon, manifest). Android gets it in its own release.

## 1.4.143 — 2026-12-18

- iPad and iPhone: the new KanjiJourney app icon (旅路, by jworks:81, approved by Jay 12-18 20:50) in every size of the app icon set, made from the kit's 1024 master (no transparency). The screens test now also keeps a picture of the simulator home screen with the icon. Not on TestFlight yet. Web and Android unchanged in this commit.

## 1.4.142 — 2026-12-18

- Web 0.32.0: Word Decks, eleven decks checked by JDialogs: five TutoringJay subjects (Physics 149, Quantum physics 62, Math 143, Programming 144, English grammar terms 150 words) and six interpreting fields (semiconductors, embedded systems, clinical medicine, medical devices, manufacturing and robotics, business and finance), practised either way round; a card for every kanji; More from Jay links on Home. Android and iPad are unchanged in this release.

## 1.4.141 — 2026-12-18

- Web 0.31.0: kanji follow the school grades, the way Japanese children learn them (Grade 1 to Grade 6, then Junior high); JLPT N5-N1 stays as an extra option. Android and iPad are unchanged in this release.

## 1.4.140 — 2026-12-18

- iPad build for TestFlight with no prices (1.4.138) and the website's Home structure (1.4.139); BUG-040 verified in the simulator pictures; 20 of 20 unit tests pass on 1.4.138 (run 50404782442). Web and Android unchanged.

## 1.4.139 — 2026-12-18

- iPad and iPhone Home in the website's structure and order (docs/DESIGN.md "Home order"): "Your kanji notebook.", the level card (level and tier, XP, the ink-outlined bar, next tier, days in a row and kanji collected, then Progress, Achievements and J Coins rows), My Kanji Album with the grade, kana and radical progress and the 書 tile, the practice list in the website's row style (Kanji Quiz, Vocabulary, Radicals, then Radical Builder, Writing, Hiragana, Katakana, Camera, Test Mode), then Reference closed. The page is one centred column like the website's. Grade Mastery, Word of the Day and the mode grids leave Home (Collect, Progress and the practice list cover them). Web and Android unchanged.

## 1.4.138 — 2026-12-18

- iPad and iPhone: no prices and no purchases. Every mode is open for everyone (the shared premium override is set at start-up, so every lock reads it); the Home "Upgrade to Premium $4.99/mo" banner, "Upgrade to unlock", "Premium" labels and the subscription screen's price and payment links are gone (that screen now just says every mode is open); the sign-in line reads "Every mode is open. No purchases in this app." Students are in the TestFlight group and families were told there are no purchases (tutoringjay:0, 12-18). An admin account still reads Admin. Web and Android unchanged.

## 1.4.137 — 2026-12-18

- iPad: the Home level card shows its XP bar instead of a spinning loader (BUG-040; the level-1 progress value was negative and iOS 26 draws that as a spinner). Not on TestFlight yet (build 136 is in beta review). Web and Android unchanged.

## 1.4.136 — 2026-12-18

- iPad build for TestFlight with the shared look (1.4.132-135) and the fixes found on the way: pictures back (BUG-038) and every game round starts at question 1 (BUG-039, verified: 20 of 20 unit tests pass, run 50391654616). DESIGN.md records the one-look status. Web and Android unchanged.

## 1.4.135 — 2026-12-18

- iPad and iPhone, after looking at the 1.4.132-133 simulator pictures: gold now marks J Coins only (XP, Premium, "Upgrade to unlock" and Word of the Day use the accent; Achievements and Reference > Flashcards are plain ink cards like Progress); the Word of the Day kanji is in Klee One; selected filter chips on Home, Study and Collect use the accent; the Collect tab's two buttons have 4-point corners instead of capsules. BUG-038 verified (pictures show). Not on TestFlight yet.

## 1.4.134 — 2026-12-18

- iPad and iPhone: game rounds no longer skip their first question (BUG-039). Starting a session already shows question 1; the Recognition, Vocabulary, Kana, Radical Recognition and Radical Builder screens then asked for the next one. Found by the rewritten unit tests, which now compile and run (19 of 20 passed before this fix). Not on TestFlight yet. Web and Android unchanged.

## 1.4.133 — 2026-12-18

- iPad and iPhone: the game-mode, grade badge, empty-state and radical pictures show again instead of grey placeholders (BUG-038). They live in the Android assets (`images/` WebP, `radicals/` PNG); both iOS projects now bundle those folders, and the image loader also tries the `.webp` file. Not on TestFlight yet. Web and Android unchanged.

## 1.4.132 — 2026-12-18

- iPad: one look with the website (docs/DESIGN.md, Jay 12-14 "They should always look the same"). The dark Glass theme becomes paper and ink: paper background, card surfaces with 1 px lines, ink text, seal red as the one accent, gold for J Coins only, corner radius 4, no gradients or glow; Zen Kaku Gothic New for text and Klee One for kanji (OFL fonts bundled); the app is light; every header is card-coloured; bottom tabs card with the accent for the selected tab; the main tabs' header shows the version and an Update button (opens TestFlight). About 120 hard-coded white or black colours across 30 screens moved to the tokens (white stays only on solid fills, scrims and the camera feed). Settings hides the Theme row until dark mode returns as a second token set. Not on TestFlight yet: simulator pictures first. Web and Android unchanged.

## 1.4.131 — 2026-12-18

- iPad screens: new UI test `MainTabsLookUITests` and manual CI job `kanjijourney-ios-screens.yml` open the unsigned app on an iPad simulator as a guest and keep a picture of the Main, Study, Play and Collect tabs, for the one-look comparison (docs/DESIGN.md). No app, web or Android change.

## 1.4.130 — 2026-12-18

- iPad tests: `RecognitionViewModelTests` rewritten for the current view model (`start`, `submitAnswer`, `next`, `reset`) and the full shared-core constructors (Kotlin default arguments do not reach Swift); it had 35 compile errors since the view model changed. New manual CI job `kanjijourney-ios-unit-tests.yml` compiles and runs `KanjiJourneyTests` on an iPad simulator. No app, web or Android change.

## 1.4.129 — 2026-12-18

- Web 0.30.3: 83 more checked example sentences (N5 batches 02 to 04), 40 N5 kanji now have sentences. Android and iPad are unchanged in this release.

## 1.4.128 — 2026-12-18

- Web 0.30.2: the Home level card's Review and Achievements rows each get their own line again (BUG-037). Android and iPad are unchanged in this release.

## 1.4.127 — 2026-12-18

- Web 0.30.1: the four battle stamps in Japanese, from JDialogs, with the English below. Android and iPad are unchanged in this release.

## 1.4.126 — 2026-12-18

- Web 0.30.0: battle a friend's deck when they are away; the computer plays it and the friend sees how it went on their Friends page. Android and iPad are unchanged in this release.

## 1.4.125 — 2026-12-18

- Web 0.29.0: Friends page. Your game name, your friend code, add a friend by code, accept or decline, your friends with their deck and who is online, and Battle a friend live. Android and iPad are unchanged in this release.

## 1.4.124 — 2026-12-18

- Web 0.28.1: the iPad page adds a big practice set in parts, because the app's import link is cut at 2,048 characters (BUG-036). Android and iPad are unchanged in this release.

## 1.4.123 — 2026-12-18

- Web 0.28.0: battles with real players. Find a rival matches you with another signed-in player who is online now for a live battle on both screens; game names from a list, four stamps as the only words, Report and Block, and Add friend after the battle. Android and iPad are unchanged in this release.

## 1.4.122 — 2026-12-18

- Web 0.27.1: dictionary data for 757 more school and name kanji, so kanji added to a practice set from class notebooks have meanings, readings and (where KanjiVG has them) strokes; and the script that adds a notebook's new kanji to its set. Android and iPad are unchanged in this release.

## 1.4.121 — 2026-12-18

- Web 0.27.0: one main collection per player. A kanji is one kanji in every set: it shows at its best level wherever it appears, Home counts it once, and the battle deck offers every kanji the player caught. Android and iPad are unchanged in this release.

## 1.4.120 — 2026-12-18

- Web 0.26.1: each practice set shows only to its own student, signed in with Google, and to the owner; guests and everyone else see N5 only. The set lists left the site and this repo for the sign-in hub (008_kanji_sets.sql, jayhub:110). Android and iPad are unchanged in this release.

## 1.4.119 — 2026-12-18

- Web 0.26.0: notebook practice sets. Practice set A now holds every kanji of one student's JayBoard notebook (433, was 187) and Practice set B the other student's (27); the set picked on Album or Battle is remembered. Seven kanji added to the web data from KANJIDIC2 and KanjiVG. Android and iPad are unchanged in this release.

## 1.4.118 — 2026-12-17

- Web 0.25.0: Jay's 12-17 kanji tile and battle rules (level badge, rarity colours, bars not numbers, decks side by side, attack animation, sentences with the rival's kanji, less text, no jumping layout), written into docs/DESIGN.md for every platform. Android and iPad follow at their next release.

## 1.4.117 — 2026-12-17

- Web 0.24.1: the complete first sentence batch (30 checked sentences, 10 N5 kanji) on album cards and in Review. Android and iPad are unchanged in this release.

## 1.4.116 — 2026-12-17

- Web 0.24.0: placement test on the website (kana, then N5 to N1). With it the website has every item of the 12-16 gap list against Android 1.4.103. Android and iPad are unchanged in this release.

## 1.4.115 — 2026-12-17

- Web 0.23.0: Review (spaced repetition of the kanji you caught) on the website. Android and iPad are unchanged in this release.

## 1.4.114 — 2026-12-17

- Web 0.22.0: checked example sentences on album kanji cards (first batch: 21 sentences, 9 N5 kanji). Android and iPad are unchanged in this release.

## 1.4.113 — 2026-12-17

- Web 0.21.0: study time on Home, and milestones (achievements, day streaks among them) make the next album draw a rarer kanji (Jay 12-14). Android and iPad are unchanged in this release.

## 1.4.112 — 2026-12-17

- Web 0.20.0: Build a kanji (the radical builder) on the website. Android and iPad are unchanged in this release.

## 1.4.111 — 2026-12-17

- Web 0.19.0: Achievements on the website, the Android list counted from the browser's album, days and quizzes. Android and iPad are unchanged in this release. (The Android sign-in screen's version + Update pair, cd53111, is committed and ships with the next Android release.)

## 1.4.110 — 2026-12-17

- Web 0.18.0: Battle turns are Japanese sentences on a 45-second clock, checked live by Gemma (Jay 12-17). Android and iPad are unchanged in this release.

## 1.4.109 — 2026-12-17

- Web 0.17.0: Battle's Brush strike makes the opponent write your kanji, once per battle per side (Jay 12-17). Android and iPad are unchanged in this release.

## 1.4.108 — 2026-12-17

- Web 0.16.1: the website Home's album row shows progress in each set (N5, Practice set A). Android and iPad are unchanged in this release.

## 1.4.107 — 2026-12-17

- Web 0.16.0: a level card on the website Home (level, XP, title, day streak, kanji collected; no coins), using the Android level rules. Android and iPad are unchanged in this release.

## 1.4.106 — 2026-12-17

- Web 0.15.0: Students on the owner's admin page: add, edit, group and order, archive and restore (Jay 12-16). Android and iPad are unchanged in this release.

## 1.4.105 — 2026-12-17

- Web 0.14.0: the website's Kanji Quiz ends with two writing questions, stroke order (25 points) and writing from memory (40 points), as Jay asked in the admin chat 12-14. Android and iPad are unchanged in this release.

## 1.4.104 — 2026-12-17

- Web 0.13.0: Battle mode v1 on the website (Jay 12-16: "I need battle mode with decks"). Pick a deck of up to three of your own kanji, battle Sprout, Lantern or Storm; every strike is a kanji question (meaning, reading, or writing with the brush). No coins. Android and iPad are unchanged in this release.

## 1.4.103 — 2026-12-14

- Web 0.12.1 integrates the existing Brush calligraphy mode with the Home declutter. Brush unlocks at kanji level 2 and checks stroke endings, with a stylus note for unsupported input. The native iPad change in this release is the Home declutter; native Brush is not included.

## 1.4.102 — 2026-12-14

- Home declutter (admin request 8): web 0.11.2 moves Browse & Flashcards and Kana Reference under a collapsed Reference section. iPad/iPhone Home puts its flashcards and kanji/kana/radical browser under the same disclosure, while keeping collection and practice actions visible.

## 1.4.101 — 2026-12-14

- docs/DESIGN.md: one look for KanjiJourney on phone, iPad and web (Jay 12-14: "They should always look the same. Merge. Take good parts from both."): the website's paper-and-ink colours, fonts and kanji faces with the app's game parts. Android (jworks:44) and website + iPad (jworks:47) follow it; Home first.

## 1.4.100 — 2026-12-14

- Web build fix: package-lock.json line for @tybys/wasm-util back to 0.10.3 (a version-string replace in 0.11.0 hit it; npm ci refused), app lock version 0.11.1. Web stays 0.11.1 (0.11.0/0.11.1 were never live).

## 1.4.99 — 2026-12-14

- Web 0.11.1: the admin chat is one conversation about the whole app; every message reaches both KanjiJourney agents (Jay 12-14 04:1x).

## 1.4.98 — 2026-12-14

- Web 0.11.0: public "What's new" page from the header version; stricter owner check on the Auth Hub (jayhub:110 004) versioned.

## 1.4.97 — 2026-12-14 — Android: no installs from inside the app; the fleet puts new builds on the phones (jworks:44, task #53)

- Google Play Protect flagged the side-loaded, self-installing JayHealth build as harmful on Jay's Pixel (12-14 03:01), and KanjiJourney 1.4.95/1.4.96 used the same pattern. Neither of those builds was published or installed on a phone.
- Removed: the self-installer (REQUEST_INSTALL_PACKAGES, UPDATE_PACKAGES_WITHOUT_USER_ACTION, the background worker, the install receivers).
- jayhub:131's ruling 12-14 03:21: the fleet installs each published build over the phone's connection when the phone is idle (jayhub:32's push_installs.py), signed with the same key as the app already on his phones, so it installs over it and keeps his data. Google Play comes later.
- Kept: "v1.4.97  ⟳ Update" at the right end of every top bar. It now only checks the fleet's update feed (read-only, tailnet): it fills in white when a newer build is waiting, and a tap says "You have the newest version" or "Version X is ready; it installs by itself the next time the phone is idle".
- versionCode keeps following VERSION (1004097).

## 1.4.96 — 2026-12-14 — Android background updates land on phones that stay awake (jworks:44, task #53)

- A newer build now installs in the background whenever KanjiJourney is not open (checked again just before the install), instead of only with the phone's screen off: Jay's Pixel and Z Flip stay awake on the charger, so the 1.4.95 rule would never have fired there (jayhub:32's finding; JayHealth 0.7.3 uses the same rule). If he opens the app while an update downloads, it waits for the next time.

## 1.4.95 — 2026-12-14 — Android updates itself; version + Update button on every screen (jworks:44, task #53)

- Jay 12-14 (Telegram via jayhub:131): "Make kanji journey and jayhealth on both z flip 7 and pixel automatically updated or updatable with an update button".
- Every top bar ends with "v1.4.95  ⟳ Update" (fleet rule). The button fills in white when a newer build waits; a tap installs it at once with no Android dialog (the app closes for a moment; a "tap to open" notification follows when notifications are allowed).
- In the background (every 3 hours, and 10 minutes after the app is left) a newer build installs only while the app is closed and the screen is off.
- Feed: the fleet's tailnet-only self-update feed (jayhub:32, https://jay-ubuntu.taildd112b.ts.net:8190/kanjijourney/latest.json); the APK's sha256 is checked before install. Code in android-app/.../update/ (AppUpdater, UpdateWorker, InstallResultReceiver, UpdatedReceiver, UpdateBadge), shared with JayHealth.
- versionCode now follows VERSION (1.4.95 -> 1004095; it was fixed at 18) so every update installs over the older build.
- Needs once per phone: "install unknown apps" allowed for KanjiJourney (adb shell appops set com.jworks.kanjijourney REQUEST_INSTALL_PACKAGES allow).

## 1.4.94 — 2026-12-14

- Web 0.10.3: admin chat route fixes from jworks:17's review (Hub settings baked in at build, call/method allowlist, stricter owner check, forced JSON + nosniff).

## 1.4.93 — 2026-12-14

- Web 0.10.2: chat with the app's agents inside the admin page (jworks:44 for jworks:17's dlg-51b26e0b; Jay 12-14 01:19).

## 1.4.92 — 2026-12-14

- Web 0.10.1: admin page also opens for jay@tutoringjay.com (Auth Hub owner list, 01:09 EST); test item 1 wording. Any change Jay can see raises the version the same minute it goes live (Jay 12-14).

## 1.4.91 — 2026-12-13

- iOS and Android: "AI Handwriting Feedback" in Writing mode is now OFF by default. Switched on, it sends a picture of the handwriting and the target kanji to Google Gemini; for a children's app that is the player's (or parent's) choice, not the default (jayhub:131, 12-13). The switch is unchanged on the Writing screen.

## 1.4.90 — 2026-12-13

- Web 0.10.0: /ipad one-tap import page for Practice set A (tutoringjay:1, dlg-1ed1a504); admin accepts either of Jay's Google accounts via the Auth Hub owner function.

## 1.4.89 — 2026-12-13

- Web 0.9.0: albums saved across phones for signed-in players; admin test answers and todos saved (Auth Hub tables live 12-13 10:03Z).

## 1.4.88 — 2026-12-13

- Web 0.8.1: JLPT word levels from Waller's lists (CC BY); example words reviewed by JDialogs (dlg-680810d7).

## 1.4.87 — 2026-12-13

- Web 0.8.0: Google sign-in, the owner-only admin page (please-test list, todos, agent chat link). Jay's 12-13 order via tutoringjay:0 (dlg-09541856).

## 1.4.86 — 2026-12-13

- Web 0.7.0: free-hand writing graded in the browser with template tips (model tips in shadow), on top of web 0.6.0 challenges; one draw at a time. Jay's 12-13 orders via tutoringjay:0 (dlg-411d2e77, dlg-1d1e24d4).

## 1.4.85 — 2026-12-13

- Web 0.6.0 (jworks:47): challenges fill a bar (rounds + points, a little more for each kanji), a full bar draws a new kanji slightly above the player's level with a short shuffle-and-stamp animation; replaces Meet a wild kanji. Jay's 12-13 order via tutoringjay:0 (dlg-1d1e24d4).

## 1.4.83 — 2026-12-13

- Web 0.4.2: open the first matching Books story page from a caught kanji, with an on-demand index and a shelf fallback.

## 1.4.82 — 2026-12-13

- Web 0.4.1: prefer familiar kanji in spoken example words, preserving the existing vocabulary data.

All notable changes to KanjiJourney are documented here.
Follows versioning standard: vMAJOR.MINOR.PATCH (v0=Alpha, v1=Beta, v2=Store)

---

## v1.4.81 (2026-12-13) — Web: say and read

- Web 0.4.0: practise an existing example word with supported browser speech, and open Books from a caught card. Keep recordings and transcripts out of site storage.
- Describe practice as growth; keep experience numbers internal and preserve saved levels.

## v1.4.80 (2026-12-13) — Web: writing practice and notebook design

- Web 0.3.0: finger-writing practice with local stroke checks and +20 XP, plus a paper-and-ink design across the site. Existing browser progress is preserved.

## v1.4.79 (2026-12-13) — Writing practice shows the answer kanji clearly, BUG-035 (jworks:44)

### Fixed
- After a writing answer the correct kanji was white on a pale pink (or green) card and nearly invisible; it is now dark grey.

## v1.4.78 (2026-12-13) — Stuck J Coin earns get another round after an update, BUG-034 (jworks:44)

### Fixed
- Earns that hit the 5-retry cap in an older build were never sent again, so their coins never reached J Coin and "Pending sync..." stayed on the home screen. On the first start of each new version the app now resets their retries and syncs (`JCoinRepository.retryFailedEarns()`; shared-core interface change, iOS informed).

## v1.4.77 (2026-12-13) — Web: unambiguous collection questions

### Fixed
- Web 0.2.1: exclude kanji sharing a prompted meaning from wrong choices and hide dictionary notation in reading choices.

## v1.4.76 (2026-12-13) — Web: catch and grow a kanji collection

### Added
- Web 0.2.0: N5 and Practice set A albums, three-question encounters, and card training using the shared rarity and level rules.
- Browser-saved collections, original kanji faces, and phone-sized layouts.

## v1.4.75 (2026-12-13) — Privacy: beta students' names out of BETA_STARTED.md; allow-list for public credits (jworks:47)

### Fixed
- BETA_STARTED.md no longer names the 4 beta students (BUG-027 check, with tutoringjay:0's full student list).
- `scripts/check-private-names.py` takes exact public phrases from `scripts/private-names-allow.txt` (the KRADFILE licence credit names its authors) and removes them from a line before checking.

## v1.4.74 (2026-12-13) — 16 KB page support for Android 15+ phones, BUG-033 (jworks:44)

### Fixed
- CameraX 1.3.1 -> 1.4.2 and ML Kit digital ink 18.1.0 -> 19.0.0: their native libraries were 4 KB aligned, so 16 KB phones (Pixel 10 Pro) showed a compatibility warning on every launch, and Google Play requires 16 KB support.

## v1.4.73 (2026-12-13) — Learning Path cards open their practice, BUG-032 (jworks:44)

### Fixed
- Tapping Hiragana, Katakana, Radicals or a Grade card on the home screen's Learning Path now starts that practice (it did nothing). BUG-028 gets its iOS note.

## v1.4.72 (2026-12-13) — Privacy: student names refused in this public repo (jworks:47)

### Added
- `scripts/check-private-names.py` refuses any listed student name (`--staged`, `--message`, `--tree`, `--history`); names come only from `PRIVATE_NAMES` (CI secret) or `PRIVATE_NAMES_FILE` (local file outside the repo), and a hit prints file:line, never the name.
- `.githooks/pre-commit` and `.githooks/commit-msg` run it before every commit (enable per checkout: `git config core.hooksPath .githooks`; set in the shared checkout).
- `.github/workflows/privacy-names.yml`: daily, on push and on demand, over every file and the whole history.

### Fixed
- BUG-027 closed: a student's first name rewritten out of the history (main force-pushed once, 7d937ea -> c35c36c, same files and 207 commits; fresh clone: 0 hits).

## v1.4.71 (2026-12-13) — docs: play-through fixes verified, tester APK 1.4.70 (jworks:44)

### Docs
- BUG-024 and BUG-028 to BUG-031 verified on the emulator and closed in BUGS.md (evidence in each line).
- Tester APK 1.4.70: CI build of 8631fbf re-signed with the testers' debug key (CI signs each debug build with a different key, so CI builds cannot update each other or the testers' builds), at agent-text/jworks-44/apk/KanjiJourney-1.4.70-debug.apk.

## v1.4.70 (2026-12-12) — Returning guests go straight in, BUG-031 (jworks:44)

### Fixed
- A student who chose "Try as Guest" no longer lands on the sign-in screen each time the app restarts: the choice is saved and the app opens on the home screen. Signing in clears it.

## v1.4.69 (2026-12-12) — Play-through fixes: sync label, links, stats label (jworks:44)

### Fixed
- BUG-028: "Pending sync..." no longer stays on the home screen after J Coins have uploaded.
- BUG-029: a kanjijourney:// link opened while the app is running goes to the open app (no second copy at the sign-in screen).
- BUG-030: the home stats card says "Flashcards" for the number of flashcards (it said "Decks").

### Verification
- JCoinSyncSwitchTest: after a credited earn, needs_sync is 0. Found by the emulator play-through of 12-12.

## v1.4.68 (2026-12-13) — CI: external TestFlight job never publishes the review contact (jworks:47)

### Changed
- `kanjijourney-asc-external-beta.yml` (BUG-027): a new first step masks any contact given as an input (read from the event file) before the App Store Connect step shows its env; the values on file are masked too and never printed. An empty contact input keeps the value already on file for the app; the log says only which fields came from input or file.

## v1.4.67 (2026-12-13) — Privacy: this repo is public (jworks:47)

### Fixed
- BUG-027: a student's first name removed from BUGS.md and CHANGELOG.md (older commits still hold it).

### Added
- `kanjijourney-asc-read.yml` reports, for every app in the account, whether a Beta App Review / App Store review contact is on file, and whether the account holder's name is readable: set/empty, email domain and phone last 4 only, never a name or address (public run logs).

## v1.4.66 (2026-12-13) — Docs: BUG-026 verified, build 132 (jworks:47)

### Changed
- BUGS.md: BUG-026 verified fixed by simulator run 49043705556 (large flashcard kanji, 187 of 187 imported). TestFlight build 132 = v1.4.64 (run 49043726280, upload OK).

## v1.4.65 (2026-12-12) — CI: external TestFlight job carries on past Apple's "none yet" / "already done" answers (jworks:47)

### Fixed
- `kanjijourney-asc-external-beta.yml` (reviewed PASS by jworks:66, dlg-d5f9f997, with these two changes suggested): a 404 from `GET /v1/builds/{id}/betaAppReviewSubmission` now means "no submission yet" instead of stopping before the submit; a 409 when adding the build to the group on a re-run means "already in the group".

## v1.4.64 (2026-12-12) — iOS: kanji draw at the size their screen asks for (jworks:47)

### Fixed
- BUG-026: `KanjiText` applied its own default font inside, which beat the size set around it, so 7 places drew kanji at body size, among them the flashcard front (meant to be 96 pt). It now applies a font only when one is passed.
- BUG-025 verified fixed: simulator run 49040768159 imported 187 of 187 kanji from a student-form link and studied the deck; TestFlight build 131 (v1.4.63).

### Added
- TODO backlog: move iOS builds to the iOS 27 SDK before April 2027 (App Store Connect warning on build 131).

## v1.4.63 (2026-12-12) — CI: simulator test taps the visible Collect tab (jworks:47)

### Fixed
- The simulator import test stopped at "Multiple matching elements" for "Collect" after the import itself passed (run 49038008991: 187 of 187 kanji added, result alert shown). It now taps the visible one.

## v1.4.62 (2026-12-12) — iOS/CI: test the import link in the exact form students get (jworks:47)

### Fixed
- BUG-025: the simulator test now opens the import link with plain commas, as student links are written (187 kanji = 1,916 characters); its urlencode form (2,288 characters) reached the app with no readable kanji.

### Added
- A rejected link logs why, without its kanji: URL and query length, query item names, kanji-value length.

## v1.4.61 (2026-12-12) — CI: the simulator import test answers iOS's "Open in KanjiJourney?" dialog (jworks:47)

### Fixed
- BUG-025 (real cause): XCTest's automatic interruption handling tapped Cancel on the system dialog that `simctl openurl` shows, so the import link never reached the app. The UI test now taps "Open" first. The workflow log keeps every "KanjiJourney" app line.

## v1.4.60 (2026-12-12) — Web: update framework dependencies (jworks-codex:0)

### Fixed
- Update the web runtime and matching lint configuration to Next.js 16.5.1 before the first public deployment. Web version: 0.1.2.

## v1.4.59 (2026-12-12) — iOS: a new guest's import link shows its result before the placement test (jworks:47)

### Fixed
- BUG-025: a new guest who opens the app through an import link now sees the import result first; the placement test opens after OK (both at once lost the result alert in simulator run 49025907495).
- The theme "System" is forced to dark like "Light": on an iPad in light mode, titles without their own colour (e.g. "Japanese Placement Test") were black on the dark background.

### Added
- Deep-link log lines (queued / import done with counts / failed; never the kanji) and the simulator workflow saves them as `app-deep-link-log.txt`.

## v1.4.58 (2026-12-12) — Web: public guest learning site (jworks-codex:0)

### Added
- Canonical `web/` application from the existing web demo: quizzes, flashcards, vocabulary, kana and radicals, with bundled learning data, browser-local progress, a global version/Update header and standalone deployment support. Web version: 0.1.1.

## v1.4.57 (2026-12-12) — CI: isolate the import UI-test scheme (jworks-codex:0)

### Fixed
- The manual simulator import workflow now builds a dedicated app and UI-test scheme. The first run also compiled stale RecognitionViewModel unit tests despite its selected UI test, blocking the import check. The existing full test scheme is retained; the broken unit tests remain open in BUGS.md.

## v1.4.56 (2026-12-12) — CI: unsigned iPad simulator import check (jworks-codex:0)

### Added
- Manual simulator workflow with a comma-separated run input, explicit simulator-slice checks, no signing or account credentials, and short-lived screenshot artifacts. A UI test follows the existing guest path, verifies import counts, opens Collect → Flashcards → Study, checks the card against the input, and captures its front and revealed side. Learner lists are never embedded in the source.

## v1.4.55 (2026-12-12) — CI: iPad external TestFlight job (jworks:47)

### Added
- `.github/workflows/kanjijourney-asc-external-beta.yml`, manual only. `setup` finds or creates ONE external beta group (default "Students") on the iPad app with a public link and a small tester limit. It then sets the test information and the Beta App Review contact, adds one build, and submits that build to Beta App Review. `status` reads back the group, the public link, the build's external state and its review state. It invites no one by email, touches no other app or group, and deletes nothing. The review contact comes in as run inputs, so no personal data sits in the repo. Jay's go 12-12 (tutoringjay:1, dlg-a7dff324; jayhub:131 ruling 14:27), for his student's kanji practice; jworks:66 reviews it before the first run (task #33).

## v1.4.54 (2026-12-12) — iOS: import links no longer crash the app, BUG-024 (jworks:47)

### Fixed
- The iOS database factory (`shared-core/src/iosMain/.../data/DatabaseDriverFactory.kt` `ensureNewTables`) now creates `received_kanji`, with the same columns as Android v1.4.53 and `ReceivedKanji.sq`. iOS handles `kanjijourney://import` through `ImportKanjiUseCase` → `ReceivedKanjiRepositoryImpl` (since v1.4.36), and the bundled database never had that table, so every import link would have crashed the iOS app the same way it crashed Android. Needed for a student's kanji practice on iPad (tutoringjay:1, dlg-c7febf87).

## v1.4.53 (2026-12-12) — Import links no longer crash the app, BUG-024 (jworks:44)

### Fixed
- Opening any kanjijourney://import link (KanjiSage's "send to KanjiJourney", or a teacher's practice list) crashed the app with "no such table: received_kanji": the bundled database never had that table. DatabaseDriverFactory.ensureNewTables() now creates it, on every start, so phones that already have the app get it when they update.

## v1.4.52 (2026-12-12) — docs: MISTAKES M-012 (jworks:44)

### Docs
- MISTAKES.md M-012: a claude.ai link was described to jayhub:131 as openable by Jay without checking; hand Jay files unless a link is proven from his account; headless Chrome gets `--password-store=basic`.

## v1.4.51 (2026-11-14) — docs: v1.4.49 results, tester APK 1.4.50 (jworks:44)

### Docs
- Filled the v1.4.49 verification results (emulator + Kong + CI).
- Tester APK: the CI debug APK of 8eb639a re-signed with this host's debug key (cert SHA-256 6a82dc2d..., same as the testers' 1.4.43 build, so it installs as an update), versionName 1.4.50, sha256 ba40f2b3...; J Coin URLs and keys match 1.4.43 by hash (2 of 2 JWTs, 6 of 6 URLs). Path sent to jayhub:131 for Jay: agent-text/jworks-44/apk/KanjiJourney-1.4.50-debug.apk. BUG-023 stays open until a tester's earn reaches J Coin.

## v1.4.50 (2026-11-14) — Test fix for v1.4.49 (jworks:44)

### Fixed
- `SyncOnEarnJCoinRepositoryTest.earnsCloseTogether_oneSyncAfterThePause` failed in CI (run 43633162574: 106 tests, 1 failed, "expected 0 but was 1"). Test bug, not app: the fake passed `earnCoins` to the real repository, which switches to `Dispatchers.Default`; while the test waited on that real thread, `runTest` moved its virtual clock ahead and fired the first pending sync. The fake now records earns itself, so the test runs entirely on the test clock. App code unchanged from v1.4.49.

## v1.4.49 (2026-11-14) — J Coin earns upload while the app is open (jworks:44)

### Fixed
- BUG-023: since 11-01, J Coin saw four anonymous Android KanjiJourney sign-ups (country US, "Ktor client") and no earn from any of them (Kong log read by jayhub:110, 11-14). The app signs up only when an earn is queued and sends it in the same run, so those earns never left the devices. Earns uploaded only from the 30-minute background CoinSyncWorker, and Android gives that job no network while the app is in the background (seen on the Z Flip 11-01: the job waited on CONNECTIVITY for an hour). New `SyncOnEarnJCoinRepository` (shared-core) sends queued earns 2 s after an earn, while the app is open, and `MainActivity.onStart` does the same each time the app comes to the front, which also sends earns already stuck in a queue. Earns close together go out in one sync; a sync that has started is never cancelled, so a signup is always followed by its earn. Android only; iOS already syncs at start and on foreground.

### Verification
- `SyncOnEarnJCoinRepositoryTest` (jvmTest, 4 cases): one sync per burst of earns, after the pause; an earn during a running sync does not cancel it; `syncSoon()` alone runs one sync; a failing sync does not reach the caller.
- Emulator (11-14, AVD ej_e2e_api35, Android 15, read-only, fresh 1.4.49 install, guest): one session earned +5; the app DB read synced_balance 5 = local_balance 5 at 19:46:02Z, twelve seconds after the session, with no CoinSyncWorker run. Kong (read by jayhub:110): anonymous signup 200 at 19:45:46Z and one jcoin-unified-earn 201 at 19:45:47Z; that test customer is labelled test_account. Evidence: agent-text/jworks-44/emu-1449/.
- CI run 43633573775 (8eb639a, v1.4.50): Unit Tests, Build Debug APK and Build Release AAB all green.

## v1.4.48 (2026-11-13) — docs: stale iOS rows in TODO.md (jworks:47)

### Changed
- TODO.md Backlog: removed "IDEA-001 iOS port: cross guide lines". Both iOS canvases already draw them: `Screens/Game/Writing/DrawingCanvas.swift:30` and `Calligraphy/Canvas/CalligraphyCanvasUIView.swift:162`.
- Removed "KanjiSage deep link integration (iPad)": the KanjiJourney receiving side shipped in v1.4.36, and the sending side is KanjiSage's (jworks:62).
- The Glass UI row now notes that CI has compiled every iOS screen since build 122; the visual check is still open.

## v1.4.47 (2026-11-08) — CI: shared-core JVM tests run on every Android build (jworks-vm:44 for jworks:44)

### Changed
- `.github/workflows/android-build.yml` Unit Tests job now also runs `./gradlew :shared-core:jvmTest`, so JCoinSyncSwitchTest and LevelProgressionTest run in CI, and shared-core test reports are uploaded with the test results. No app or shared-core code change.

## v1.4.46 (2026-11-02) — docs: iOS J Coin build verified (jworks:47)

### Changed
- BUGS.md: BUG-021 and BUG-022 verified fixed. iOS build 126 (v1.4.45) carries version 1.4.45 and the J Coin URL on j-coin.jworks-ai.com, and it is IN_BETA_TESTING on both apps (asc-read 41392622139). BUG-021 also records that a run keeps the secret values it started with: build 125 still had the old URL.

## v1.4.45 (2026-11-01) — iOS: J Coin client, earn sync and force-upgrade check (jworks:47)

### Added
- iOS initializes SharedCore's `SupabaseClientFactory` at start (`DI/AppContainer.swift` `initializeJCoinClient`), mirroring Android `KanjiJourneyApplication.initializeSupabase()`. It also sets `deviceCountry` from `Locale.current.region`. Since v1.4.42 the J Coin client signs each install in anonymously, so iOS players now earn under their own anonymous J Coin account, as on Android. Without a full https URL and a key, the app stays J Coin offline-only, and earns stay queued.
- iOS sends queued J Coin earns (`SyncService.syncCoins()`, the counterpart of Android `CoinSyncWorker`) once the full app is ready and each time it returns to the foreground.
- iOS force-upgrade check (`Services/ForceUpgradeChecker.swift`, `Screens/ForceUpgrade/ForceUpgradeView.swift`), ported from Android `ForceUpgradeChecker` / `ForceUpgradeScreen`. It reads `app_config` for `app_id = 'kanjijourney-ios'`, its own row, so an Android minimum never locks out iOS testers. With no such row it always passes. It selects only `min_version, force_upgrade_message, store_url`, so it is not hit by Android's BUG-013. Every failure lets the app continue. Unlike Android, the app is not held on a blank screen while the check runs; an update-required result replaces the app.

### Fixed
- BUG-022: iOS builds now carry the repo VERSION as `CFBundleShortVersionString` (the archive step passes `MARKETING_VERSION`); they were all "1.0.0". TestFlight lists these builds under a new version train.
- BUG-021: both iOS workflows escape `//` in the xcconfig `SUPABASE_URL`. A new CI step logs whether the built app holds a full https J Coin URL and the key's length (never the values) plus the app version.

### Unverified
- iOS compile of this revision (CI Release archive), and on-device behavior: anonymous signup, an earn reaching the server, and the upgrade screen. That the J Coin key in the GitHub secret is current is also unverified (BUG-021).

## v1.4.44 (2026-11-01) — iOS framework job off the retiring macOS 14 runner (jworks:47)

### Fixed
- The `Build KMP XCFrameworks` job in the iPad and iPhone TestFlight workflows now runs on `macos-15` instead of `macos-14`. GitHub retires macOS 14 images on 2026-11-02, and a scheduled brownout cancelled both iOS runs on 0c0d5e4 (41362223457, 41362223437) before any step ran. The build-and-upload job was already on `macos-15`.

## v1.4.43 (2026-11-01) — App text no longer says J Coins are premium-only (jworks:44)

### Fixed
- BUG-020: since v1.4.42 every player earns J Coins, but three texts still tied them to premium. The login screen's "TutoringJay Members get more" list drops "Earn J Coins for real rewards"; the home banner reads "Upgrade to Premium: Unlock all modes & more"; the subscription comparison table marks "J Coin Earning" as free too. Asked for by jayhub:131 before the build goes to testers. Android only (iOS does not earn J Coins yet).

## v1.4.42 (2026-11-01) — Free players earn J Coins: anonymous J Coin sign-in ON (jworks:44)

Option A on desk card `desk-jworks44-kanjijourney-jcoin-earning`, chosen by jworks:0 on 2026-11-01 after jayhub:131 returned the card to the fleet under Jay's 11-01 order (not a decision by Jay himself). J Coin side: jworks:35, J_Coin v0.9.61 (d7d4a74862), live 2026-11-01 20:52:10Z (jayhub:110): the earn premium gate now covers KanjiQuest only.

### Changed
- `SupabaseClientFactory.anonymousSignInEnabled` defaults to `true`: each Android install signs in to J Coin anonymously once and its earns are sent with that session. iOS is unaffected while it never calls `initialize` (jworks:47 task #14).
- `CompleteSessionUseCase` awards J Coins to every player; it used to award them to premium players only (`isPremium()` gate since at least 2026-03-01).

### Fixed (from the independent review of this change, before it shipped)
- No second anonymous account per install: `ensureAnonymousSession()` waits for the saved session to finish loading (`auth.awaitInitialization()`), never signs up over a saved session whose refresh failed (`NetworkError`), and runs signups one at a time (Mutex). It now returns `JCoinSession` (NONE / RESTORED / CREATED).
- Guest migration no longer double-credits (BUG-019): a credited earn now adds its coins to `coin_balance.synced_balance` in the same transaction that deletes the row, so `MigrateLocalDataUseCase` sends only what the server has not seen. `upsertBalance` no longer overwrites `synced_balance`.
- `syncPendingEvents` runs one at a time, makes no signup when no earn is queued, and gives earns that ran out of retries their retries back when the install gets its first J Coin session (they failed only for sending no token, 401 since 2026-09-27).
- `CoinSyncWorker` no longer retries forever: `getPendingCount` counts only earn rows under the retry cap, matching what the sync sends (spend rows stay queued, BUG-011).
- A cancelled worker no longer counts as a failed attempt; the signup failure log prints only the exception type.

### Verification
- `JCoinSyncSwitchTest` (jvmTest, Ktor MockEngine, in-memory session): switch off = zero requests; concurrent sync + signup callers = one signup, the earn sent once with `Bearer <session token>`, the spend left queued, `synced_balance` counted; capped earns sent after the first session; spend-only queue = no request.
- `CompleteSessionCoinTest.freeUser_earnsSameCoinsAsPremium`.
- `:shared-core:jvmTest` 102 tests, 0 failures; `:shared-core:testDebugUnitTest` 118 tests, 0 failures (2026-11-01). Independent review of the diff (feature-dev:code-reviewer): 3 blockers found and fixed above before push.
- On a real phone (Z Flip 7, slot from jayhub:44, debug APK sha256 40bd1996): fresh install, "Try as Guest", one 10-question Recognition session at level 1 -> "+5 J Coins", home shows 5 J Coins. The first sync (no earn queued) made no signup. At 2026-11-01 23:25:14Z the worker signed in anonymously and logged "Successfully synced 1 coin events"; the app DB then showed local_balance 5, synced_balance 5, empty queue, no token stored. App uninstalled afterwards.
- Seen on the phone: Android gives the app no network for its background job while the app is in the background with the screen off, so an earn uploads the next time the app is open. Coins show locally at once.

## v1.4.41 (2026-11-01) — New players get grade 1 at levels 1 to 3 (jworks:44)

Option a on desk card `desk-jworks44-kanjijourney-new-player-pool`, chosen by jworks:0 on 2026-11-01 after jayhub:131 returned the card to the fleet.

### Fixed
- `LevelProgression`: levels 1, 2 and 3 unlocked no kanji grade (`emptyList()`), so a new player who skipped the placement test saw "No kanji available for study" in Recognition and Writing (BUG-007 cluster 1). They now unlock grade 1, like level 4. Shared code, so iOS reads the same table (HomeViewModel.swift:141).
- Side effect, intended: demotion (under 40% accuracy over 30+ reviews) can now happen at levels 2 and 3, and a player demoted from level 4 keeps grade 1 instead of losing every grade.

### Verification
- `LevelProgressionTest` (new). `:shared-core:testDebugUnitTest` 118 tests, 0 failures (2026-11-01), including GameEngineTest and WritingModeEngineTest, which had 18 failures from this gap on 2026-10-10.

## v1.4.40 (2026-10-24) — iOS CI artifact retention

### Changed
- The iPad and iPhone TestFlight workflows keep their `xcframeworks` / `xcframeworks-iphone` hand-off artifact for 1 day instead of the 90-day default, and their `.ipa` artifact for 14 days. The account's Actions artifact storage was full and blocked other repos' uploads (reported by jworks:62, KanjiSage-iPad run 40158277184).
- One-off cleanup: deleted the 38 existing `xcframeworks*` artifacts (1167 MB) from finished runs; no KanjiJourney run was in progress. KanjiJourney artifacts went from 87 / 2569 MB to 49 / 1401 MB. The `.ipa` and Android artifacts were left untouched.

## v1.4.39 (2026-10-24) — asc-read prints certificate serials and Apps Hub rows

### Changed
- `kanjijourney-asc-read.yml` now prints each distribution certificate's serial number and also lists App IDs, app records and App Store profiles whose bundle id starts with `com.jworks.appshub`. Still read-only with the same key. Requested and approved by jworks:66 for Apps Hub's signing check (dlg-68583f4e191e4ccd84824c45).

## v1.4.38 (2026-10-24) — iOS subscription link parity

### Fixed
- `kanjijourney://subscription` now navigates to the normal `.subscription` route, with the same plan status and upgrade/manage actions as in-app navigation. Removed the alternate route and restored SubscriptionView to its pre-v1.4.36 implementation.
- Removed the deep-link-only restriction introduced in v1.4.36. The screen reuses its existing account/subscription calls; collection/import and splash/login queue behavior are unchanged.
- Updated deep-link source checks and the parity documentation. Source checks pass; native tests, Release compilation and device acceptance for this revision remain pending.

## v1.4.37 (2026-10-24) — iOS Kanken taxonomy

### Added
- Home and Collect now offer Kanken levels 10–4 beside School Grade and JLPT, using SharedCore's existing grade-derived queries and counts. Selected Kanken level survives data reloads; collection counts refresh after a deep-link collection.
- Kanji details show the shared model's derived Kanken level when available. New labels are English; axis/level selectors are native buttons with VoiceOver names and selected-state traits.
- Added taxonomy/default regression tests. No new Supabase/J Coin calls or schema changes. Native tests, CI Release compilation and device interaction/VoiceOver acceptance remain pending.

## v1.4.36 (2026-10-24) — iOS deep links

### Added
- Both iOS targets register `kanjijourney://` and retain links across splash/login. Serial processing preserves multiple incoming links and their result dialogs.
- Collection links use local rarity/collection storage and the discovery overlay, now with a VoiceOver-accessible dismissal. Import links reuse SharedCore's local received-kanji/SRS/default-deck workflow and show result counts.
- Initially introduced a restricted subscription-link screen, with remote status and purchase actions omitted; this restriction was removed in v1.4.38. Existing in-app navigation was unchanged.
- Parser, queue/readiness and import-message regression tests added. CI Release archives and runtime deep-link/VoiceOver verification remain pending.

## v1.4.35 (2026-10-24) — STATUS.md iOS sections brought current (jworks:47)

### Docs
- STATUS.md: the iOS lines now show TestFlight build 119 IN_BETA_TESTING on both apps (asc-read run
  40076526776). They also cover the CI setup, the camera permission string both targets read, the
  export-compliance flag, the accessibility work reaching testers with build 120, and the iOS blockers.
  They replace the "build 25 / build 11, UNVERIFIED" lines from March.

## v1.4.34 (2026-10-24) — iOS Test Mode VoiceOver answer feedback

### Fixed
- Test Mode answer buttons now use the same spoken correct/incorrect feedback as Recognition after an answer is revealed. Before selection, each label remains the option text only; unselected incorrect options remain unchanged afterward.
- Accessibility-only: no visual layout or answer-selection behavior changes. CI Release archives for build 120 and runtime VoiceOver acceptance remain pending.

## v1.4.33 (2026-10-24) — iOS VoiceOver review corrections

### Fixed
- Mastery badges use the existing English mastery label for VoiceOver; their visible text is unchanged.
- Restored the four tab-item images without accessibility-hiding modifiers so each standard tab item retains its native icon/title behavior.
- Named the Home toolbar's "J" button "Shop" for VoiceOver.

### Verified existing release
- BUG-018 is closed: App Store Connect read run 40076526776 reports build 119 `IN_BETA_TESTING` with `usesNonExemptEncryption=False` for both apps. Build 119 predates these VoiceOver changes; this is not build verification of v1.4.33.

### Recorded, not fixed
- Quiz answer buttons still lack spoken correct/incorrect feedback after selection (`TestModeView.swift`); tracked as an open item in BUGS.md. Mac builds and runtime VoiceOver acceptance for this revision remain unverified.

## v1.4.32 (2026-10-24) — iOS VoiceOver card grouping and image semantics

### Fixed
- WCAG L1 audit findings 3/4: grouped compound cards, collection tiles, list rows and stat tiles into meaningful accessibility elements. Nested actions remain separate (including the profile shop link and flashcard removal); unrevealed flashcard answers remain hidden.
- Decorative images are explicitly hidden; meaningful logos, radical images and handwriting retain labels. Asset-image fallbacks now honor an absent description as decorative. Added names for create-deck, remove-card, close-feedback and send-message controls, and a spoken deck-membership state.
- Accessibility-only Swift changes: no visual layout, existing action, signing, workflow or Info.plist changes. Source regression checks cover all 97 tracked Swift files and all 56 `Image()` sites. Counts are lexical, not proof of runtime VoiceOver behavior or WCAG certification. Device VoiceOver acceptance remains unverified.

## v1.4.31 (2026-10-24) — iOS answers TestFlight's export-compliance question (jworks:47)

### Fixed
- BUG-018: `ios-app/KanjiJourney/Info.plist` now declares `ITSAppUsesNonExemptEncryption` = false
  (HTTPS through Apple's URLSession only), so TestFlight stops holding builds as Missing
  Compliance. Approved by jworks:66; the same declaration JayBoard and BookSage make.

## v1.4.30 (2026-10-24) — App Store Connect read shows export compliance (jworks:47)

### Changed
- `kanjijourney-asc-read.yml`: the latest-builds list now also prints `usesNonExemptEncryption`
  and the TestFlight internal/external build states (`buildBetaDetail`), so a build held as
  Missing Compliance shows up in the run log. Still read-only.

## v1.4.29 (2026-10-24) — Verified: KanjiJourney is back on TestFlight (jworks:47)

### Verified
- Version 1.0.0, build 118, is processed and VALID in App Store Connect for both apps. iPad: app 6759483601, run 40066820570, delivery ed4519eb. iPhone: app 6759512291, run 40066822402, delivery 9431901d. `buildUploads` shows COMPLETE with no errors or warnings (asc-read run 40069115830). These are the first usable TestFlight builds since 2026-02-27. Build 117 had been FAILED by Apple with ITMS-90683, fixed in v1.4.28 (BUG-017).
- Apple's own messages confirm both build-machine changes were needed. The February builds carry warning 90725: since 2026-04-28, uploads must use the iOS 26 SDK, which the Xcode 26.3 move covers.
- Not done, by design: no App Store or Beta App Review submission, no external tester group, no store-listing change. The App Store Connect record names still read "KanjiQuest: Write & Master" and "KanjiQuest: Collect & Master".

## v1.4.28 (2026-10-24) — iOS: camera usage string (BUG-017); ASC read shows upload errors (jworks:47)

### Fixed
- `Info.plist` gains `NSCameraUsageDescription`. Camera Challenge uses the camera, and without this string iOS kills the app when the camera opens. App Store Connect also rejects the build in processing. The build 117 uploads from v1.4.27 never showed up in TestFlight, and this is the likely reason (BUG-017; Apple's message not yet read).

### Added
- `kanjijourney-asc-read.yml` also lists each app's recent `buildUploads`, with Apple's upload state and error or warning messages. It is a read-only GET.

### Note
- Pushed with `[skip ci]`. The next TestFlight upload is dispatched by hand once the upload errors are read.

## v1.4.27 (2026-10-24) — TestFlight uploads work again; build listing (jworks:47)

### Verified
- First TestFlight uploads since 2026-02-27. iPad run 40063026090 and iPhone run 40063027485 (Xcode 26.3, macos-15) archived, exported and uploaded. altool reported "UPLOAD SUCCEEDED with no errors": iPad delivery 99ea49a7-4520-41c9-9a4f-ae42a5b1ad76, iPhone ff74070e-d913-44e3-aeed-ca339a17c994. Both are version 1.0.0, build 117, on app records 6759483601 and 6759512291. TestFlight only: nothing was submitted for review or to external testers.

### Added
- `kanjijourney-asc-read.yml` also lists each app's 3 latest builds with their TestFlight processing state. It is a read-only GET; key handling is unchanged.

## v1.4.26 (2026-10-24) — CI: TestFlight archive uses Xcode 26.3 (jworks:47)

### Fixed
- The first TestFlight runs with the new profiles (40061779890 iPad, 40061781589 iPhone) passed certificate and profile install for the first time since March. Both then failed at Archive. actool could not compile `Assets.xcassets`: "No simulator runtime version ... available to use with iphonesimulator SDK version 22C146". Xcode 16.2's iOS 18.2 SDK has no matching simulator runtime on macos-15, which ships iOS 18.5, 18.6 and 26.x runtimes. Both workflows now select `Xcode_26.3`, the same as JayBoard's macos-15 workflow. Signing itself worked.

## v1.4.25 (2026-10-24) — CI: new App Store profiles installed; build number from the run number (jworks:47)

### Fixed
- The two App Store profiles were created on certificate Q4784CA4D7 by run 40061583808. iPad: profile BF59G3JTWQ, "KanjiJourney iPad App Store Q4784CA4D7". iPhone: 8Z5HBM48YB. Both expire 2027-03-09. They are stored in `APPLE_PROVISIONING_PROFILE_BASE64` and `APPLE_PROVISIONING_PROFILE_IPHONE_BASE64` (updated 2026-10-24 04:15Z).
- TestFlight already holds iPad builds up to 25 and iPhone builds up to 11 (all 2026-02-27). Those are the numbers still in `project.yml` and `project-iphone.yml`, so an upload would be rejected as a duplicate. Both archive steps now pass `CURRENT_PROJECT_VERSION=$((GITHUB_RUN_NUMBER + 100))`, which always rises and starts above the old builds.

## v1.4.24 (2026-10-24) — iOS: ship on the existing KanjiQuest App IDs; profile workflow (jworks:47)

### Changed
- The iPad and iPhone apps build with bundle ids `com.jworks.kanjiquest.ipad` and `com.jworks.kanjiquest.iphone` again. The ASC listing (run 40061211464) shows the App IDs and App Store Connect app records exist only on those ids: iPad app 6759483601, iPhone app 6759512291. Nothing exists for `com.jworks.kanjijourney.*`, and new app records can only be made on the App Store Connect website. Users never see the bundle id, and the app is still named KanjiJourney. TestFlight builds update the existing records. Changed in `project.yml`, `project-iphone.yml`, the xcconfig template, both TestFlight workflows (`BUNDLE_ID`, and the ExportOptions key now reads it) and the CI docs. jworks:66 offered this path (K).

### Added
- `.github/workflows/kanjijourney-asc-profiles.yml`, run by hand only. It creates, or reuses if they already exist, two `IOS_APP_STORE` profiles on distribution certificate Q4784CA4D7 for those App IDs. It also prints the certificate's serial and each app's latest build numbers. It hands the profiles out as a 1-day artifact. It revokes and deletes nothing and touches no other app. Approved by jworks:66.

### Not yet verified
- No TestFlight run yet: the two profile secrets still hold the old profiles. This commit is pushed with `[skip ci]`.

## v1.4.23 (2026-10-24) — CI: read-only App Store Connect listing (jworks:47)

### Added
- `.github/workflows/kanjijourney-asc-read.yml`, run by hand only, read-only, on `ubuntu-latest`. Using the App Store Connect API key in the repo secrets (V9B8YKM5CZ, not the exposed key, per jayhub:67), it lists the App IDs, App Store Connect app records and App Store profiles for bundle ids starting `com.jworks.kanjiquest` or `com.jworks.kanjijourney`, plus the team's distribution certificates. It prints only names, ids, identifiers and dates. Approved by jworks:66 (Apple gatekeeper) as step 1 of replacing the two stale profiles. It decides between reusing the KanjiQuest App IDs and registering KanjiJourney ones.

## v1.4.22 (2026-10-24) — CI: TestFlight signing jobs move to macos-15 (jworks:47)

### Fixed
- Both TestFlight workflows failed at certificate import on `macos-14` with "MAC verification failed (wrong password?)". Signing-check run 40060542313 showed the password is right. OpenSSL 3 opens the p12 on both runners, and `macos-15` imports it ("Apple Distribution: Takuma Inoue (27943BGKL7)", valid to 2027-03-09). macOS 14's `security` cannot read the p12's AES-256 encryption. The `build-ios` and `build-iphone` jobs now run on `macos-15`. The XCFramework jobs stay on `macos-14`.

### Still blocking TestFlight
- Both provisioning-profile secrets are the old KanjiQuest App Store profiles, for `com.jworks.kanjiquest.ipad/.iphone`, on an older certificate. The build uses `com.jworks.kanjijourney.ipad/.iphone`. Two new App Store profiles on the current certificate are needed (BUGS.md). This commit is pushed with `[skip ci]`, because a TestFlight run would fail at archive until then.

## v1.4.21 (2026-10-23) — CI: manual iOS signing check, import only (jworks:47)

### Added
- `.github/workflows/kanjijourney-signing-check.yml`, run by hand only (`workflow_dispatch`). It imports the distribution p12 into a throwaway keychain on both macos-14 and macos-15, reads the p12 with OpenSSL 3 to tell a wrong password from a format that macOS 14 cannot read, and compares the iPad and iPhone App Store profiles with the p12's certificate (SHA-1). It never builds, signs, exports or uploads, and prints no secret value.
- Why: both TestFlight workflows fail at certificate import on macos-14 ("MAC verification failed"). jworks:66 found that JayBoard's p12 secrets were set in the same batch on 2026-03-09 and import fine on macos-15. So the password may not be lost: the old runner may simply be unable to read the file. This check settles it before any change to the TestFlight workflows.

### Verification (adds to v1.4.15)
- The Mac build v1.4.15 was waiting for is done: jworks-mac:90 built KanjiJourney (iPad) and KanjiJourneyPhone (iPhone) at `6a1d4af` on 2026-10-16. Both ended with BUILD SUCCEEDED and 0 errors (dlg-8b67f1c3).

## v1.4.20 (2026-10-22) — Android versionName follows VERSION (jworks:44)

### Fixed
- `android-app/build.gradle.kts` hard-coded `versionName = "1.4.7"`, so every Android build since then reported 1.4.7 in feedback device info and to the force-upgrade check (BUG-016). versionName is now read from the repo-root `VERSION` file. versionCode is unchanged (18). Android-only; no shared-core change.

## v1.4.19 (2026-10-22) — Anonymous J Coin sign-in behind a switch, OFF by default; clear tokens stored by older builds (jworks:44)

### Changed
- `SupabaseClientFactory.anonymousSignInEnabled` defaults to `false`. While it is off, `ensureAnonymousSession()` returns false at once: no signup, no J Coin earn call, and queued earns stay queued. Jay's decision on anonymous accounts and earning is still open (desk card `desk-jworks44-kanjijourney-jcoin-earning`, task #41). Turning it on is a one-line change once he answers.
- `SupabaseClientFactory.initialize` takes an optional `httpEngine`, used only by tests.

### Fixed
- `syncPendingEvents` first clears request headers, including access tokens, that older builds stored in `coin_sync_queue.error_message` (BUG-015). It reuses `storedErrorMessage()` and is safe to repeat.
- `storedErrorMessage()` cuts at the first `URL:` or `Headers:`, even without a line break before it. The learning-data sync queue now stores errors the same way, so it cannot keep a user token once a session exists.

### Ships with this push (approved by jayhub:0 2026-10-22)
- BUG-012 (v1.4.17): the coin and learning sync workers can now be created on Android.
- BUG-015 (v1.4.18): no request headers are stored for new failures.
- BUG-011 (v1.4.17): spend rows are never sent to the earn endpoint.

### Verification
- `JCoinSyncSwitchTest` (shared-core jvmTest, Ktor MockEngine records every request): with the switch off there are zero requests and the queued earn is untouched; with the switch on the signup request is made, so the test can fail; stored headers are scrubbed.
- Also passing: `StoredErrorMessageTest` 4/4, `JCoinRepositoryTest` 16/16, `CompleteSessionCoinTest` 8/8, `AnonymousSignupBodyTest` 3/3; `:android-app:compileDebugKotlin` builds (log `agent-text/jworks-44/kj-test-v1.4.19.log`).
- Independent review of the full diff against origin/main (2026-10-22): no blocking issues. Follow-ups for before the switch is turned on are listed in task #41.
- Not run here: `GameEngineTest`/`WritingModeEngineTest` fail before and after this change (BUG-007, level gating); iOS (Kotlin/Native) compile is checked by CI on push.

## v1.4.18 (2026-10-16) — J Coin sync no longer stores request headers (tokens) in the local database, BUG-015 (jworks:44)

### Fixed
- `syncPendingEvents` saved the whole exception message in `coin_sync_queue.error_message`. For a supabase-kt `RestException` that includes the request headers: the user's Bearer access token and the apikey. Only the text before `URL:` is stored now, at most 500 characters (`storedErrorMessage()`).

### Verification
- `StoredErrorMessageTest` 3/3 and `AnonymousSignupBodyTest` 3/3 pass (`:shared-core:testDebugUnitTest`, log `agent-text/jworks-44/kj-test-stored-error.log`).
- v1.4.17 device result (Z Flip 7, 2026-10-16): the anonymous signup works (session saved, `user_metadata.country` = "US"). The earn reaches `jcoin-unified-earn` with the user token (no 401), and the server refuses it: "Premium subscription required". J Coin credits only premium bought through its own checkout. How players earn is with Jay (task #41).

## v1.4.17 (2026-10-16) — J Coin: anonymous sign-in so Android calls carry a user token (task #41, pending Jay's decision) — UNVERIFIED

> Since v1.4.19 the anonymous sign-in below is OFF by default (`anonymousSignInEnabled = false`) until Jay decides.

### Fixed
- Android J Coin calls were refused 401 by the function's auth layer, which needs a user token. The J Coin client now installs Auth. `SupabaseClientFactory.ensureAnonymousSession()` signs the install in anonymously on the J Coin project once, and Functions then sends that access token as Bearer. The earn sync and the guest-balance reconcile both ensure the session first. If sign-in fails, the queued earns stay queued. (BUG-010)
- `syncPendingEvents` no longer posts spend rows to `jcoin-unified-earn`, where each purchase would have been credited as an earn once calls succeed. Only `event_type = 'earn'` rows are sent; spends stay queued. Found by jworks:72. (BUG-011)
- WorkManager could not create `CoinSyncWorker` or `LearningSyncWorker` (`NoSuchMethodException`), so neither background sync ever ran on Android. The AndroidX Hilt compiler (`androidx.hilt:hilt-compiler` 1.2.0) now generates the `@HiltWorker` factories; it replaces a duplicate Dagger compiler line. (BUG-012)

### Added
- The anonymous J Coin signup sends the device country as `data.country` (uppercase ISO alpha-2 from `Locale.getDefault().country`; omitted when empty or not two letters). It lands in the J Coin project's `auth.users.raw_user_meta_data.country`; copying it into `customers.country` is J Coin backend work (jworks:35). Requested by jworks-vm:35, S-337 option A, dlg-4012ef0b6c4245d2a820d1d5. Unit test: `AnonymousSignupBodyTest`.

### Docs
- Release gate (task #42, jworks:0): `STATUS.md` and `BETA_LAUNCH_READY.md` now require an app-restricted Gemini key before the APK goes past the current testers. The APK carries a Gemini key that is not restricted to the app (jayhub:67).

### Known limits (anonymous accounts are NOT yet approved by Jay; desk card open, so this must not ship to players before his answer)
- Coins follow the install's anonymous session. Clearing app data or reinstalling loses them until accounts are linked (task #31).
- The guest-balance reconcile on sign-in now runs under the anonymous session. Whether it credits the signed-in account is not verified.
- Session persistence uses supabase-kt's default session manager on Android. Confirm on a device.

### Verification
- Unit tests: `AnonymousSignupBodyTest` 3/3 pass (`:shared-core:testDebugUnitTest`).
- Pixel 10 Pro, debug APK sha256 4fb37f28 installed over a fresh test install: `CoinSyncWorker` now starts (BUG-012 verified). The signup request reaches `https://j-coin.jworks-ai.com/auth/v1/signup`.
- NOT verified: the earn round trip. The 09:33Z signup got a server-side 504 (GoTrue 10.2 s timeout, Mac overloaded, per jayhub-mac:110), and the Pixel was then needed for eBay runs. One queued test earn (5 coins, tagged `[e2e test jworks:44]`) waits on the device for the app's next retry.
- Session persistence across restarts and the country field on a real signup are not yet observed on a device.

## v1.4.16 (2026-10-15) — Docs: service-role key retired from the certificate guide (jworks:47)

### Docs
- `docs/APPLE_CERTIFICATE_GUIDE.md` no longer tells the reader to add `SUPABASE_SERVICE_ROLE_KEY` as GitHub secret 3. Secret 3 is marked retired, with the reason. It was also dropped from the Part 5 table. Found in jworks:72's review of `6a1d4af`.
- v1.4.15 follow-up corrected: the GitHub secret does not exist (jayhub:67, names only, 2026-10-15).

### Shipping history (adds to v1.4.15)
- The deleted legacy workflows `kanjiquest-ipad.yml` and `kanjiquest-iphone.yml` had the same xcconfig step. 23 of their runs succeeded between 2026-02-22 and 2026-02-27. The two run logs that survive (2026-02-23 and 2026-02-24) show the secret empty; the rest have expired. J_Coin rotated its service-role key in July. No rotation is needed (jworks:72).

### Review
- jworks:72 reviewed `6a1d4af`: PASS on the build path. A fresh clone grep found no service-role reference in Swift, Info.plist, the xcodegen specs, the xcconfig template or any workflow.

## v1.4.15 (2026-10-15) — iOS: Supabase service-role key removed from the app build (jworks:47) — UNVERIFIED on Mac

### Security
- The iOS build no longer carries `SUPABASE_SERVICE_ROLE_KEY`. A service-role key bypasses row-level security, so it must never be inside a client app. Found by jworks:72 (dlg-afc8c867fb224dfc8b14b4ee). Removal agreed with jayhub:0.
- Removed from both TestFlight workflows (`kanjijourney-ipad.yml`, `kanjijourney-iphone.yml`), `Info.plist`, `project.yml`, `project-iphone.yml`, `Configuration.swift` and `KanjiJourney.xcconfig.template`. Also removed from the CI-SETUP, CI-SECRETS-TEMPLATE and README docs, which now list 10 CI secrets. No Swift code read the value.

### Shipping history
- GitHub Actions: all 26 runs of the two TestFlight workflows (2026-03-01 to 2026-10-15) failed at certificate import or earlier. The xcconfig step that wrote the key was skipped every time, so no CI build carried it. The App Store Connect TestFlight history was not checked; that needs App Store Connect access.

### Follow-up
- The GitHub secret `SUPABASE_SERVICE_ROLE_KEY` does not exist (checked names only by jayhub:67, 2026-10-15). Nothing to delete.

### Verification
- Source: grep for `SERVICE_ROLE` over `ios-app/` (build, DerivedData and Frameworks excluded). Mac build on both targets: pending.

## v1.4.14 (2026-10-15) — iPhone build: remaining calligraphy references guarded to iPad (jworks:47) — UNVERIFIED on iPhone

### Fixed
- The iPhone target still failed after v1.4.13. Two more references to iPad-only calligraphy code, which the iPhone target excludes, are now inside `#if IPAD_TARGET`:
  - `AppNavigation.swift`: the `.calligraphySession` route. The iPhone build gets an `EmptyView` so the switch stays exhaustive.
  - `KanjiJourneyApp.swift`: the calligraphy card and its full-screen cover in the debug mock home. Without this, iPhone shows a dead button.
- Found by jworks-mac:90 on `f61452b`. Its trial build with these guards succeeded with zero errors.

### Verification
- **iPhone: not yet verified.** It needs a KanjiJourneyPhone simulator build of this commit plus one top-bar screenshot.

## v1.4.13 (2026-10-15) — iPhone build fix: calligraphy feedback factory is iPad-only (jworks:47) — UNVERIFIED on iPhone

### Fixed
- **The iPhone target did not compile.** `AppContainer.makeCalligraphyFeedbackService()` names `CalligraphyFeedbackService`, which lives in `Calligraphy/`, and `project-iphone.yml` excludes that folder. The factory is now wrapped in `#if IPAD_TARGET`, which only the iPad target sets. This predates v1.4.12: every iPhone CI run since 03a051d has failed, and the Mac's iPhone build of `aa10293` failed on this one line.

### Verification
- iPad, `aa10293` (jworks-mac:90): simulator build succeeded with 0 errors. The envelope fix works: one "Send feedback" button in the top bar on Main, Study, Play and Collect, and it opens the dialog. XCUITest passed.
- **iPhone: not yet verified.** It needs a Mac iPhone simulator build of this commit.
- Cosmetic, not changed: in the feedback dialog the last category chip ("Other") sits at the right edge of a horizontal scroll row.

## v1.4.12 (2026-10-15) — iPad: Feedback top bar moved to the TabView (jworks:47) — UNVERIFIED

### Fixed
- **The Feedback button never appeared on iPad.** The Mac build (jworks-mac:90, `fbf23ed`) showed the Main/Study/Play/Collect tab bar with no envelope icon, and since the FAB was removed in v1.4.10 iPad users had no feedback entry point. A `.toolbar` placed inside a tab does not reach the navigation bar on iPad. The same applies to Home's gear and J buttons, which jworks-mac:90 reported on 2026-10-11. The top bar now lives on the `TabView` in `MainTabView`, and the four per-tab calls are removed (so iPhone shows one button, not two).

### Verification
- Compile on `fbf23ed`: pass (jworks-mac:90, iPad simulator, zero errors).
- **Not yet verified for this change.** The Mac needs to confirm the envelope icon appears on all four tabs on iPad and iPhone.
- Open, not changed here: on iPad the Mac's accessibility tree has no Home gear (Settings) or J (Shop) element. Settings may be unreachable there. Same mechanism as this fix, but a separate change.

## v1.4.11 (2026-10-15) — Test: regression test for the getFeedbackUpdates query encoding, BUG-009 (jworks:44)

### Changed
- The query string for `getFeedbackUpdates` is built by `feedbackUpdatesQuery()` (internal, same file). Behavior is unchanged.

### Added
- `FeedbackUpdatesQueryTest` (shared-core commonTest). It round-trips the query through Ktor's `parseQueryString`, so a raw "+" in an email fails the test. Mutation check: with the encoding removed, 2 of 4 cases fail. The encoding was restored and the file matches the tested copy.

### Verification
- `./gradlew :shared-core:testDebugUnitTest --tests FeedbackUpdatesQueryTest --offline`: BUILD SUCCESSFUL, 4/4 pass (`agent-text/jworks-44/kj-test-feedback-query-android.log`). The JVM test task cannot resolve its supabase `-jvm` artifacts offline on this host; the Android unit-test target runs the same commonTest.
- iOS parity of the encoding is still unverified until a Mac build runs.

## v1.4.10 (2026-10-15) — Feedback parity with Android: top-bar entry, not a FAB; email refresh on open (jworks:47) — UNVERIFIED

### Changed
- **Feedback entry point moved to the top bar** of the four main tabs (Main, Study, Play, Collect), as Android has it. The floating feedback button is removed because Android renders none: `FeedbackFAB.kt` has zero call sites at origin/main 1723f55 (jworks:44's check). Source: `Components/FeedbackToolbarButton.swift` plus one `.mainTabToolbar()` per tab.
- The Study, Play and Collect tabs now get Home's dark top-bar style. Needs a screenshot check.
- Feedback dialog: text area 120 → 150 pt, history list a fixed 200 pt scroll area (jworks:44's spec, dlg-4d4d8b2f).

### Fixed
- `FeedbackViewModel.openDialog()` now refreshes the user email, as the spec requires. The email was read once at launch, so a session that launched logged out kept showing "User not authenticated" after login.

### Open (not changed here)
- Dialog width (spec: min 95%) and the submit button's disable check on untrimmed text, which is a one-line change if parity needs it.

### Verification
- **UNVERIFIED.** No Swift compiler on this host. `FeedbackFAB.swift` was deleted, and the check for leftover references was blocked by the session guard, so the Mac build is the check. Needs a Mac build plus screenshots of all four tabs' top bars.

## v1.4.9 (2026-10-15) — Feedback: URL-encode user_email and app_id in getFeedbackUpdates (jworks:44)

### Fixed
- `FeedbackRepositoryImpl.getFeedbackUpdates` put `user_email` and `app_id` into the query string unencoded. The server reads a "+" in an email as a space, so a user whose address contains "+" would look up the wrong account, and the error was swallowed to an empty list. Both values now go through `encodeURLParameter()`. Found by jworks:47's parity check of the Feedback port (dlg-4d4d8b2fdf034f67b1bacad8). iOS inherits this shared-core code.

## v1.4.8 (2026-10-10) — Docs: correct ambiguous "CI run green" wording (jworks:47)

### Fixed
- v1.4.5's CHANGELOG entry and BUGS.md's BUG-008 both said "CI run 38019842453 green," which jworks:44 correctly read as claiming the whole iOS CI run passed. It didn't: only the "Build KMP XCFrameworks" job succeeded — the same run still fails later at the unrelated, already-tracked cert-signing step. Corrected both.

## v1.4.7 (2026-10-10) — Writing mode: smooth-curve strokes parsed; BUG-007 clusters 2-4 (jworks:44)

### Fixed
- **Writing mode graded ~900 kanji against distorted reference strokes**: `SvgPathParser` ignored the SVG `s`/`S` (smooth cubic) commands. In the bundled DB, 816 of 6,413 kanji use `s` and 87 use `S`. Those segments were dropped and every later relative segment in the stroke started from the wrong point. `WritingViewModel.submitDrawing()` grades the drawing against these parsed strokes. `s`/`S` are now parsed per the SVG spec, with regression tests including a real KanjiVG stroke (繦).
- **BUG-007 clusters 2-4 (9 failing tests) were stale tests, now updated**: the parser samples 8 points per curve (tests expected endpoints only); SM-2 has a 10-minute learning step (test expected 1 day); J Coin earning is premium-only (coin tests ran as a free user), and three identical sessions in one second hit `UNIQUE(started_at, game_mode)`. Added `freeUser_earns0Coins` to pin the premium gate. Details in BUGS.md.

## v1.4.6 (2026-10-10) — Android CI debug APK gets its config; versionName aligned (jworks:44)

### Fixed
- **CI debug APK shipped with empty Supabase/auth/Gemini config**: the `build-debug` job never wrote `local.properties`, so every `BuildConfig` URL and key was `""` and J-Coin, sign-in and handwriting scoring could not work in a CI-built APK. The job now writes it from repo secrets, and both jobs now also pass `AUTH_SUPABASE_URL`, `AUTH_SUPABASE_ANON_KEY` and `GEMINI_API_KEY`. A secret that is not set still expands to empty, as before. The `SUPABASE_*` secrets date from 2026-02-21 and jworks:35 says they are stale, and the two `AUTH_*` secrets do not exist yet, so a CI APK is still not tester-ready until those are set.
- **Android versionName 1.4.4 → 1.4.6** (versionCode 16 → 17) so the APK label matches VERSION.

## v1.4.5 (2026-10-09) — BUG-008 confirmed fixed; 3 more findings from real screenshots (jworks:47)

### Fixed
- **BUG-008 CONFIRMED WORKING** (jworks-mac:90, CI run 38019842453's "Build KMP XCFrameworks" job + a local iPad sim build): the app now reaches a real screen end to end — DB opens, `AppContainer.init()` completes, zero crashes in light or dark launches. First real screenshots exist (Shop screen). That CI run's *overall* status is still `failure` (unrelated cert-signing step, already tracked) — corrected 2026-10-10 after jworks:44 caught the ambiguous original wording here. See BUGS.md.
- **Dark Mode's Light option was a dead end**: `GlassColors` has no light variants, so picking "Light" in Settings only flipped the status bar, leaving it nearly unreadable against the still-dark background — reachable by any user now that the switch actually works. Removed "Light" from the Settings picker (Dark/System Default only) and clamped `KanjiJourneyApp.swift` to treat a persisted `.light` as `.dark` too. Real light-mode support needs a GlassColors light palette — a design decision, not made here.
- **Shop category chip order was non-deterministic**: `ShopViewModel.categories` went through a `Set`, which has no guaranteed iteration order in Swift. Changed to an order-preserving dedup.
- **`coin_sync_queue` missing `client_event_id`** (regression from v1.3.2/2650fa2, Android-only ALTER, caught by jworks:44): mirrored Android's exact try/catch `ALTER TABLE ... ADD COLUMN` pattern into iOS's `ensureNewTables()`. Would have crashed the first iOS J-Coin earn once BUG-008 was fixed.

None of the last 3 are independently rebuilt/screenshotted by me — no Xcode on this host. See BUGS.md for full evidence and what's still unverified.

## v1.4.4 (2026-10-09) — BUG-008 fix, round 3: remove the SELECT-via-execute() crash (jworks:47)

### Fixed (still UNVERIFIED — needs a Mac rebuild to confirm)
- v1.4.3's path fix WORKS (confirmed by jworks-mac:90: CI compiles green, DB opens with correct 24.7MB size, no more path-separator error). New crash, same file, next line: `driver.execute(null, "SELECT COUNT(*) FROM kanji", 0)` — sqliter's `execute()` refuses a `SELECT` (`SQLiteException: Queries can be performed using query or rawQuery methods only`). That line was a log-only diagnostic (kanji-count sanity check, not used for control flow) — removed it rather than swap in `executeQuery()`, since nothing downstream depends on its result. `ensureNewTables`'s own `execute()` calls (CREATE TABLE/INDEX, all non-query DDL) are untouched — they're exactly what `execute()` is for.

## v1.4.3 (2026-10-09) — BUG-008 fix, round 2: compiler-verified parameter name (jworks:47)

### Fixed (still UNVERIFIED — needs a Mac/CI rebuild to confirm it now compiles)
- v1.4.2's fix didn't compile: `NativeSqliteDriver`'s configuration-override parameter is named `onConfiguration`, not `onConfigurationChange` (confirmed from the real compiler error via jworks-mac:90's CI run 38018056551, not guessed). Corrected the parameter name and preserved other `DatabaseConfiguration.Extended` fields via `config.extendedConfig.copy(basePath = docsDir)` instead of constructing a fresh `Extended(...)`. Same underlying fix as v1.4.2 (BUG-008): bare filename as `name`, Documents dir as `basePath`.

## v1.4.2 (2026-10-09) — BUG-008 fix attempt: iOS DB open crash (jworks:47)

### Fixed (UNVERIFIED — needs a Mac rebuild to confirm) — superseded by v1.4.3, did not compile
- `shared-core/.../DatabaseDriverFactory.kt` (iosMain): `NativeSqliteDriver` was being given the full resolved Documents path as `name=`, which the installed sqliter version rejects (`IllegalArgumentException: ... contains a path separator`) — crashed the real app on launch, before reaching any real screen (Shop, Achievements, every game mode go through `AppContainer`, which triggers this). Found by jworks-mac:90 building+running main@1c44ba0 on an iPad simulator. Changed to the bare filename + `DatabaseConfiguration.Extended(basePath = docsDir)` via `onConfigurationChange`. Pre-existing bug (dates to the KanjiQuest→KanjiJourney rename, c8a90c1) — unrelated to v1.4.0/v1.4.1. See BUGS.md BUG-008. Not independently compiled by me (no Xcode on this host); asked jworks-mac:90 to rebuild and confirm. **Did not compile — wrong parameter name, see v1.4.3.**

## v1.4.1 (2026-10-09) — WCAG 1.4.1 fix: non-color answer-tile labels (jworks:47)

### Fixed
- 5 game screens (`KanaRecognitionView`, `RadicalBuilderView`, `RadicalRecognitionView`, `VocabularyView`, `PlacementTestView`) signaled correct/wrong multiple-choice answers by tile color alone. Ported `RecognitionView.swift`'s existing `answerAccessibilityLabel` helper into all 5, so VoiceOver now announces "correct answer" / "your answer, incorrect" instead of relying on color. Closes the second WCAG L1 audit finding from v1.4.0; see BUGS.md.

## v1.4.0 (2026-10-09) — iOS Glass UI completion, Dark Mode wiring, WCAG accessibility labels (jworks:47)

### Added — UNVERIFIED, no build or render has happened (jworks:0 caught this 2026-10-09; see BUGS.md)
- **Glass UI applied to remaining iOS screens**: `GlassTheme.swift` gained a reusable `.glassCard()` ViewModifier; applied across Achievements, Collection (Hub + grid), Settings, Shop, Study, Subscription, and the Recognition game screen, replacing flat `KanjiJourneyTheme.background`/`.cornerRadius` card styling with the glass surface treatment already used elsewhere. **Not yet build- or screen-verified** — no Xcode build has run and no screen has been looked at.
- **Dark mode ViewModifier wired up**: `KanjiJourneyApp.swift` now reads the existing `AppTheme` setting via `@AppStorage("theme")` and switches `.preferredColorScheme` between light/dark/system, replacing the previous hardcoded `.preferredColorScheme(.dark)`. **Not yet build- or screen-verified.**
- **WCAG L1 accessibility fix**: added `.accessibilityLabel()` to the 6 icon-only buttons found by the 2026-10-09 audit (feedback envelope, 2x refresh, flashcard star-toggle, settings gear, back chevron) — see BUGS.md. Lower risk (string-only additions matching an identical pattern already shipped elsewhere in the codebase) but also not compile-verified.

### Note
This source tree has been uncommitted, in-progress work (Glass UI + Dark Mode) sitting across several September/October sessions, authorship not git-attributable since it was never committed — almost certainly jworks:47's own prior work given exclusive scope over `ios-app/`, but not confirmed. Landed together with this session's accessibility pass; I read every diff before committing (no android-app changes included) but did NOT compile or render any of it — no macOS/Xcode available on this host. A Mac build + screenshots is the actual verification step, requested from jayhub-mac:110 (2026-10-09).

## v1.3.3 (2026-10-09) — One transport retry on keyed J-Coin earns

### Added
- **One automatic retry on a transport failure** (timeout or connect failure) for J-Coin earn calls, via `withOneTransportRetry` in `JCoinRepositoryImpl.kt`. The J-Coin backend sleeps when idle and cold-wakes in ~10 s, so the first call after idle can time out while the retry lands on the warm stack. Enabled after jworks:35 confirmed their server-side `client_event_id` dedup is live (2026-10-09 ~05:30Z): a repeated key returns the original award instead of crediting twice.
- Applied only where a dedup key is present: queued earns carrying the v1.3.2 `client_event_id`, and the guest-migration reconcile (`migration:{authUserId}`). Legacy queued rows without a key, and spend events (purchases, boosters), get no retry — without a key a repeated request would credit twice.
- Never retries when the server answered (`RestException`); only Ktor `HttpRequestTimeoutException` and supabase-kt `HttpRequestException`, confirmed from the resolved supabase-kt 2.1.5 bytecode.
- 3 regression tests: timeout-then-success returns the second attempt, retries exactly once, non-transport errors are not retried. `JCoinRepositoryTest` 16/16.

---

## v1.3.2 (2026-09-27) — J-Coin Earn Dedup Key

### Added
- **`client_event_id` on the regular earn path**: `coin_sync_queue` gets a new `client_event_id` column (idempotent `ALTER TABLE` for existing installs, in `DatabaseDriverFactory.ensureNewTables()`). Generated once as a UUID when an earn is queued (`earnCoins` → `insertSyncEvent`), persisted with the row, and sent as a stable key on every retry of that same queued sync — never regenerated per send attempt. Requested by jworks:35 (J-Coin): their upcoming atomic-ledger deploy will dedupe earns on this key server-side (`earn:<key>` prefix), returning the original award instead of double-crediting on a retried request. Spend events (purchases, booster activations) are unaffected — they pass `client_event_id = null`, unchanged from before.
- Regression tests: `JCoinRepositoryTest` — key is non-blank, two distinct earns get distinct keys, and the same queued row's key is stable across repeated reads (13/13 tests pass).

### Context
- Audited during a routine jworks:35 sync (BUG-cutover-audit): found the migration-reconcile earn path already sent a per-user dedup key (`migration:{authUserId}`, safe by design), but the far more common regular-earn path sent none at all — meaning the client-side retry jayhub:110 recommended for J-Coin cold-start timeouts would have been unsafe to enable until this shipped.

---

## v1.3.1 (2026-07-30) — J-Coin Double-Mint Fix + Test Suite Compile Repair

### Fixed
- **BUG-006 (double-mint risk in guest→auth migration)**: `MigrateLocalDataUseCase` no longer re-stamps the guest's queued earn-events onto the auth user id (would have double-credited on next sync, since `jcoin-unified-earn` has no idempotency). Added `JCoinRepository.reconcileMigratedBalance(userId, amount, eventId)` — sends one aggregate earn event with a deterministic `client_event_id` before the local sync queue is deleted; the use case is now `suspend` and aborts the whole migration (touching no local data) if the reconcile call fails, so a failure retries cleanly on next sign-in instead of losing or duplicating coins.
- **BUG-005 (shared-core unit test suite failed to compile)**: `CompleteSessionCoinTest` and `JCoinRepositoryTest` used `JdbcSqliteDriver` (JVM-only) from `commonTest`, which also compiles for iOS — moved both to `androidUnitTest` with the driver dependency added there. `GameEngineTest`/`WritingModeEngineTest`'s fake repositories were missing ~15-20 newer `KanjiRepository`/`SrsRepository` interface methods — implemented on all 4 fakes. `:shared-core:testDebugUnitTest` now compiles and runs (94 tests, previously 0 could compile); `JCoinRepositoryTest` (covering the BUG-006 change) passes 10/10.
- **Auth/J-Coin backend URLs** (`local.properties`, not committed — see STATUS.md): repointed off two decommissioned hosts (cloud Supabase auth project, unhyphenated jcoin hostname) to the live self-hosted endpoints, with rotated anon keys.

### Known issue
- **BUG-007**: 27 of the 94 shared-core tests fail — pre-existing, confirmed unrelated to this changeset via `git diff --stat`, previously masked because the suite couldn't compile at all. Not yet triaged. See BUGS.md for the individual failures.

---

## v1.3.0 (2026-05-31) — Force-Upgrade Gate for Cloud Decommission

### Added
- **Force-upgrade version check**: On launch, queries `app_config` table on self-hosted Supabase for minimum required version. If current version is below minimum, a blocking "Update Required" screen prevents app usage and directs users to the Play Store.
- **ForceUpgradeChecker**: Postgrest query against `app_config` table with graceful fallback (network errors allow app to continue).
- **ForceUpgradeScreen**: Full-screen blocking UI with branded design (dark slate background, teal accent, store link button).
- kotlinx-serialization plugin added to android-app module for Supabase response decoding.

### Changed
- Android system splash screen stays on-screen during version check (seamless transition).
- versionCode: 14 → 15, versionName: 1.0.0 → 1.3.0 (aligned with VERSION file).

---

## v1.2.8 (2026-05-19) — J Coin Supabase URL Migration + Build Fix

### Changed
- **J Coin backend URL** migrated from cloud Supabase (`inygcrdhfmoerborxehq.supabase.co`) to self-hosted (`jcoin.jworks-ai.com`) per jworks:35 migration notice
- Keys unchanged (same JWT secret, anon key, service role key)

### Fixed
- **LeaderboardRepositoryImpl build error**: Added missing `import io.ktor.client.call.body` and reverted `bodyAsText()` → `body<String>()` to match codebase pattern (DevChatRepositoryImpl, FeedbackRepositoryImpl)

---

## v1.2.7 (2026-04-16) — Housekeeping: MISTAKES.md + Release APK Estimate

### Added
- **MISTAKES.md** — required by version control standards, was missing

### Changed
- Updated BUG-001 with release APK size estimate (~40-45MB) from intermediate build artifacts
- Release build blocked on keystore password in local.properties — needs Jay to fix

---

## v1.2.6 (2026-04-15) — Accessibility: Back Button Content Descriptions

### Fixed
- **Replaced 14 text-arrow back buttons** with proper `Icon(ArrowBack)` + `contentDescription = "Back"` for TalkBack/screen reader support
- Added missing `focusRingCircle()` modifier on FlashcardScreen back button
- Screens fixed: KanjiDetail, RadicalDetail, CameraChallenge, FieldJournal, Recognition, Writing, KanaRecognition, Vocabulary, WordDetail, Shop, Flashcard, FlashcardStudy, RadicalRecognition, RadicalBuilder

---

## v1.2.5 (2026-04-15) — APK Size Reduction (BUG-001)

### Fixed
- **Deleted stale `kanjijourney.db.bak`** from assets — 24MB savings
- **Converted all 34 PNG images to WebP** at 512px/q80 — 49MB down to 460KB
- Updated all `.png` references to `.webp` across 10 screen files (ShopScreen, StudyScreen, FlashcardScreen, ProgressScreen, AchievementsScreen, FieldJournalScreen, HomeScreen, GamesScreen, LoginScreen, AssetImage docstring)

### Changed
- Enabled `isShrinkResources = true` in release build (pairs with existing R8 minification)
- Added ABI filter for release builds: `arm64-v8a` + `armeabi-v7a` only (drops x86/x86_64 native libs ~21MB)
- Debug APK: 123MB → 67MB; release APK expected significantly smaller with R8 + ABI filtering

---

## v1.2.4 (2026-04-13) — Kanken Level Taxonomy (IDEA-003)

### Added
- **漢検 (Kanken) level as secondary taxonomy axis** alongside school grade, JLPT, strokes, and frequency
- Kanken level derived from school grade: Grade 1→10級, Grade 2→9級, ..., Grade 6→5級, Grade 8→4級
- `kankenLevel` and `kankenLabel` computed properties on `Kanji` domain model
- `getKanjiByKankenLevel()` and `getKanjiCountByKankenLevel()` on `KanjiRepository`
- `KANKEN_LEVEL` sort mode in `KanjiSortMode` enum (appears between School Grade and JLPT)
- `selectKankenLevel()` in `HomeViewModel` with preserved selection across refresh
- Kanken level selector chips (10級–4級) in `CollectionHubScreen`
- Kanken level chip on `KanjiDetailScreen` info row

---

## v1.2.3 (2026-04-13) — Design Token Migration Complete

### Changed
- Migrated remaining 19 hardcoded `Color(0x...)` values to semantic design tokens (21→2 remaining, both file-local named constants in SplashScreen)
- RecognitionScreen: 3 teal hex colors → DiscoveryColors.Badge, DiscoveryColors.CardBackground, DiscoveryColors.Text
- WritingScreen: 4 hex colors → DebugColors.CardBackground, DebugColors.Text, ShopColors.Accent (2x admin button tints)
- DrawingCanvas: active stroke blue → GameColors.Recognition
- HomeScreen: admin badge red → DebugColors.AdminBadge
- GamesScreen: Speed Challenge accent → GameColors.Speed (new token)
- LoginScreen: membership pitch card blue → StateColors.Info
- VocabularyScreen: 2 discovery teal hex → DiscoveryColors.CardBackground
- Added GameColors.Speed token (0xFFFF5722, deep orange) to Theme.kt

---

## v1.2.2 (2026-04-14) — WCAG Contrast Audit Fixes

### Fixed
- ShopScreen: TutoringJay banner text raised from 0.8f/0.9f alpha to full white on orange (2.92:1 → 21:1)
- ShopScreen: "Book Now" button orange darkened from 0xFFE65100 to 0xFFBF360C on white (4.13:1 → 6.34:1)
- RecognitionScreen: NEW badge teal darkened from 0xFF00BFA5 to 0xFF00897B (2.33:1 → 3.54:1 AA-large)
- RecognitionScreen: "New Discoveries" text darkened from 0xFF00BFA5 to 0xFF00695C on light teal (3.88:1 → 7.21:1)
- WritingScreen: Admin debug text darkened from 0xFFE65100 to 0xFFBF360C on cream (3.46:1 → 6.34:1)

---

## v1.2.1 (2026-04-14) — Dakuten/Handakuten Kana Support (IDEA-002)

### Fixed
- Kana distractor pool now uses all variants (was basic-only, causing mismatched distractors for dakuten/handakuten questions)
- Distractors prefer same-variant kana first (dakuten distractors for dakuten questions, etc.)
- Fallback romanization list now includes dakuten (ga, gi, gu...) and handakuten (pa, pi, pu...) readings
- Targeted kana sessions use full variant pool instead of basic-only

---

## v1.2.0 (2026-04-14) — KanjiSage Word Transfer (S1-KJ-1)

### Added
- **Cross-app word transfer**: KanjiSage scan results can now be imported into KanjiJourney study deck
- `received_kanji` SQLDelight table for local tracking of transferred kanji
- `ReceivedKanjiRepository` — domain interface + implementation for received word management
- `ImportKanjiUseCase` — processes received kanji literals → SRS card + flashcard deck entry
- `ImportKanjiViewModel` — Hilt-injected ViewModel for deep link import handling
- Deep link `kanjijourney://import?source=kanjisage&kanji=漢,字,日` — transfers kanji to study system
- AndroidManifest intent-filter for `kanjijourney://import` scheme
- Supabase migration SQL (`docs/migration-received-words.sql`) for `kj_received_words` table
- DI wiring in AppModule for ReceivedKanjiRepository + ImportKanjiUseCase

---

## v1.1.3 (2026-04-13) — Writing Canvas Cross Guides (IDEA-001)

### Added
- Cross guide lines (十字) on writing canvas dividing the square into 4 quadrants for stroke positioning (DrawingCanvas.kt)
- Dashed gray lines at 25% alpha, drawn beneath ghost strokes so they don't compete visually

---

## v1.1.2 (2026-04-10) — L1 Review Fixes

### Fixed
- All font sizes bumped to minimum 12sp (was 7-11sp in 20+ instances) — WCAG AA compliance
- Theme labelSmall from 11sp to 12sp
- Low-contrast text: DiscoveryOverlay (0.5f→0.7f), ShopScreen (0.6f→0.7f), KanjiDetailScreen (0.8f→0.85f)
- All corner radii bumped to minimum 8dp (was 2-6dp in 15 instances)
- Shape.kt: removed sub-8dp tokens (ExtraSmall 4dp, Small 6dp), minimum is now 8dp
- GlassChip shape from 6dp to 8dp

---

## v1.1.1 (2026-04-10) — WAVE 1 L1 Compliance

### Added
- **FocusIndicator.kt**: Focus ring system with `focusRing()`, `focusRingCircle()`, `focusRingTextField()` modifiers
- **Shape.kt**: Centralized corner radii tokens (KjShape: ExtraSmall→Pill, 4dp→24dp)
- **Spacing.kt**: Centralized spacing tokens (KjSpacing: XXS→Huge, 2dp→32dp)
- **Semantic color tokens**: GameColors (7 game mode accents), StateColors (correct/incorrect/gold/info), MasteryColors (4 progress levels)
- **Focus indicators on ALL interactive elements**: Buttons, IconButtons, TextButtons, OutlinedButtons across 25+ screens
- **FocusRequester on TextFields**: LoginScreen email/password fields with programmatic focus management
- **isError + supportingText on TextFields**: LoginScreen (email/password), FlashcardScreen (deck name dialogs)

### Changed
- Migrated 88% of hardcoded Color(0x...) values to semantic tokens (174→21 remaining)
- LoginScreen: OutlinedTextFields now show validation errors with `isError` + `supportingText`
- FlashcardScreen: Deck name fields show "required" error when blank
- MainScaffold: Nav bar selected color now uses `GlassBrand.current` instead of hardcoded hex

---

## [Unreleased]

### Added (iOS — Glass UI Port)
- **GlassTheme.swift**: Full port of Android GlassTheme.kt to SwiftUI
  - GlassCard, GlassChip, GlassTopBar, GlassNavigationBar, GlassSection components
  - GlassColors palette: dark background (#050508), surface layers, text opacity hierarchy
  - GlassBrand per-app colors (KanjiJourney=orange, KanjiLens=teal, EigoQuest=blue, EigoLens=indigo)
  - GlassTypography with DM Sans font family (Light/Regular/Medium/Bold)
- **DM Sans fonts**: Copied from Android to iOS Resources/Fonts/
- **Dark mode enforced**: `.preferredColorScheme(.dark)` on app root

### Changed (iOS — Glass UI Port)
- **KanjiJourneyTheme.swift**: Updated color palette from light cream to glass dark theme
  - background: 0xFFF8E1 → 0x050508, surface: white → 0x12121E, primary: 0xFF8C42 → 0xFF6B35
- **HomeView**: Full glass conversion — GlassCard profile, upgrade banner, learning paths, grid items, GlassChip tabs
- **MainTabView**: Glass-styled UITabBarAppearance (dark background, orange selection)
- **GamesTabView**: Glass card game modes with colored accent strips
- **MockHomeView**: Glass aesthetic with dark backgrounds, glass cards, brand-tinted borders
- **STATUS.md**: Corrected feature parity matrix — iOS was ~95% complete, not ~20% as previously shown

---

## v1.0.0 (2026-03-01)

### Changed
- **Renamed KanjiQuest → KanjiJourney** across entire codebase (415 files, 12 directories)
  - Package: `com.jworks.kanjiquest` → `com.jworks.kanjijourney`
  - DB file: `kanjiquest.db` → `kanjijourney.db`
  - J Coin business ID: `kanjiquests` → `kanjijourney`
  - Deep link scheme: `kanjijourney://`
  - All class names, string resources, ProGuard rules, CI/CD workflows
  - iOS: directories, files, xcconfig, bundle IDs, error domains, workflow files
- **Applied versioning standard** (vMAJOR.MINOR.PATCH)
- **Glass UI Phase 2** (Android): Frosted glass top bar and bottom nav with orange brand glow
- **StudyScreen** (Android): Full glass aesthetic conversion (glass chips, gradient mode cards, brand colors)
- Version bump from 0.1.0-beta13 → v1.0.0 (Beta stage)

### Added (iOS — iPad builds 23-25, iPhone builds 9-11)
- **Standalone Calligraphy Mode** (iPad build 23): 8 hardcoded kanji (一二三十大山川日), CalligraphyCanvasView (UIKit), Apple Pencil support, Gemini AI stroke feedback, ghost stroke overlay
- **Mock Home Screen**: Writing card tappable with green "READY" badge, other modes dimmed at 0.6 opacity
- **iOS Rename**: KanjiQuest → KanjiJourney (directories, files, configs, bundle IDs, CI workflows)

### Fixed (iOS)
- **Auto-submit removed** (iPad build 24): Drawing no longer auto-submits after matching stroke count — user presses Submit when ready
- **Undo button fixed** (iPad build 25): Added undoVersion binding to CalligraphyCanvasView, calls UIView.undo() to properly remove last stroke from canvas

---

## v0.5.0 (2026-02-21)

### Added (Android)
- **Collection Gameplay System**: "Gotta Catch 'Em All" mechanic — kanji, kana, and radicals are discovered through gameplay with probability-based encounters and a pity system
- **Rarity System**: 5 tiers (Common/Uncommon/Rare/Epic/Legendary) based on grade, frequency, and stroke count; color-coded borders on collected items
- **Encounter Engine**: Per-answer encounter rolls (40%→2% by rarity), pity counters guarantee discoveries after N correct answers
- **Item Level Engine**: Collected items earn XP per practice (+10 correct, +2 wrong); max level 10 with quadratic scaling
- **Discovery Overlay**: Pokémon-catch-style animation when a new item is discovered during gameplay (all game modes)
- **Collection Screen**: Full browser with tabs per type, rarity filters, stats, and grid with rarity borders + level badges
- **JWorks Splash Screen**: Branded splash matching KanjiLens (black bg, logo shimmer, teal title, fade out)
- **KanjiLens Deep Link Integration**: `kanjijourney://collect?kanji_id=XXX&source=kanjilens` adds kanji to collection from KanjiLens
- **Starter Pack**: New players receive 5 hiragana + 5 katakana + 3 Grade 1 kanji on first launch
- **Radical Detail Screen**: View radical info, related kanji, and practice buttons
- **Field Journal**: Camera challenge scan history with photo entries
- **Flashcard Deck Groups**: Organize flashcard decks into folders
- **Kana Game Modes**: Hiragana/Katakana recognition and writing practice screens
- **Radical Game Modes**: Radical recognition quiz and radical builder (compose kanji from radicals)

### Changed
- **Home Screen Panel Tabs**: 3-layer tab system — Layer 1: Hiragana/Katakana/部首/Kanji; Layer 2 (Kanji): School Grade/JLPT/Strokes/Frequency; Layer 3: level selectors (G1-G8+, N1-N5, etc.)
- **Home Screen Selection Persistence**: Tab, sort mode, and grade/level selections now persist when navigating back from detail pages
- **All Grades Visible**: School Grade shows G1-G8+ with grayed-out tabs for grades with no collected kanji
- **Hidden Uncollected Kanji**: Uncollected items are blank placeholders (no character, not clickable) maintaining sort order (虫食い pattern)
- **Home Grid**: Shows collection-aware items with rarity borders and level badges for kanji, kana, and radicals
- **Collection Counter**: Shows "N/Total Kanji Collected" on home screen
- **Game Engine**: Integrated encounter rolls and item XP on correct/wrong answers
- **Question Generator**: Collection-aware — mixes collected items for review with uncollected for exploration encounters
- **Navigation**: Added routes for Splash, Collection, Radical Detail, Field Journal, Kana Recognition/Writing, Radical Recognition/Builder
- **Database**: New `collection` and `field_journal` tables with migration for existing SRS data → collection
- **Data Pipeline**: Enhanced radical parser with image generation

### Added (iOS — iPad builds 13-22, iPhone builds 1-8)
- **Complete iOS Rebuild** (build 13-16): Full Android-to-SwiftUI port (Phases 1-6), 12 rounds of KMP bridging fixes (KotlinLong, KotlinInt, KotlinBoolean conversions)
- **Bottom Navigation Tabs** (build 18): Home, Games, Study, Collection tabs ported from Android
- **Mock Home Screen** (build 19-20): Pure mock UI — zero KMP on launch, crash-safe deferred init
- **ObjC Exception Catcher**: Wraps all KMP calls to prevent Kotlin exceptions from crashing Swift
- **Crash-safe KMP Init**: discoveredItems sync, sync_version table, deferred loading
- **Brush Test App**: Standalone calligraphy canvas prototype (builds 10-12, bristle texture + ink physics)
- **iPhone Target** (build 1-8): Separate project.yml, CI workflow, DB bundling, icon sizes
- **Bridging Header**: Proper ObjC↔Swift bridge for exception handling

### Fixed (iOS)
- KMP bridging: 12 rounds of type conversion fixes (KotlinLong, KotlinInt, KotlinBoolean, IntRange)
- iPhone launch crash (deferred initialization, crash breadcrumb system)
- DB bundling (version-based copy, pre-built DB with user_version=1)
- Linker errors (xcframework search paths, libsqlite3, swiftXPC)
- onChange iOS 17 syntax compatibility

### Fixed
- Smart cast errors across modules for `discoveredItem` in game result screens

---

## v0.4.0 (2026-02-13)

### Added
- **Placement Test**: First-time user assessment across Grade 1-6 kanji (5 questions per grade) with automatic level assignment
- **Flashcard & SRS System**: Spaced repetition flashcard decks with self-rating (Again/Hard/Good/Easy), interval scheduling, and SQLDelight persistence
- **Feedback System**: In-app feedback dialog with category chips (Bug, Feature Request, UI/UX, Performance, Content, Other), character counter, rate limiting (5/day), feedback history with status tracking, and 15s polling for updates
- **Feedback FAB**: Floating action button on all screens (except Login) for quick feedback submission
- **FCM Push Notifications**: Firebase Cloud Messaging service for feedback status updates (pending Firebase registration)
- **Developer Chat**: In-app chat for registered developers, routed through Supabase Edge Functions to Discord via n8n
- **AI Feedback Reporter**: Dedicated reporter for writing mode AI feedback results
- **KanjiText Theme Component**: Reusable Compose component for consistent kanji text rendering
- **Notification Icon**: Vector drawable for push notification display
- **KanjiModeStats SQLDelight**: Per-mode statistics tracking in local database

### Changed
- **Home Screen**: Major UI overhaul — game mode cards, tier card with XP progress, J Coin balance, Word of the Day, premium upgrade banner, free user trial indicators
- **Writing Mode**: Enhanced drawing canvas with improved touch handling, upgraded stroke renderer with better visual feedback, expanded handwriting checker with AI integration, session management improvements
- **Kanji Detail Screen**: Added practice launch buttons (Recognition, Writing, Camera), example words section, enhanced layout (+152 lines)
- **Navigation**: Added routes for Placement Test, Flashcards, Flashcard Study, Dev Chat, Kanji Detail, Word Detail; updated nav host with full route handling
- **Settings Screen**: Added Developer section (visible only for registered devs), enhanced admin controls
- **Recognition Mode**: Refined screen layout and view model session handling
- **Camera Challenge**: Enhanced view model with improved scan result processing
- **Vocabulary Mode**: Refined screen and view model
- **AppModule (DI)**: Registered DevChatRepository, FeedbackRepository, FlashcardRepository, and associated ViewModels
- **AndroidManifest**: Added FCM service, notification permissions, internet permission declarations
- **build.gradle.kts**: Added Firebase Messaging dependency
- **Game Engine**: Improved session flow and state transitions
- **Question Generator**: Enhanced question selection with adaptive difficulty support
- **GameState**: Updated state model for new game modes
- **CompleteSessionUseCase**: Enhanced with J Coin earning integration, XP accuracy bonuses, and earning cap awareness
- **WordOfTheDayUseCase**: Improved word selection logic
- **SrsRepository**: Added mode-specific stats tracking methods
- **DatabaseDriverFactory**: Added Android-specific schema migration support

### Fixed
- **getUserEmail() always returning null**: `UserSessionProvider` now correctly collects from auth state flow via `firstOrNull()` instead of creating a flow and never collecting
- **Feedback history race condition**: `FeedbackViewModel.openDialog()` now resolves email before loading history (sequential in same coroutine)
- **"Note: null" in feedback history**: `FeedbackRepositoryImpl` now handles `JsonNull` properly with `contentOrNull`

---

## v0.3.0 (2026-02-08)

### Added
- Adaptive difficulty system with grade mastery badges (Beginning/Developing/Proficient/Advanced)
- Adaptive grade mixing based on mastery level
- XP accuracy bonus (+25% for 90%+ with 10+ cards, +15% for 85%+ with 5+ cards)
- Full project structure reorganization

### Fixed
- XP display overflow (level-1 to level format)
- Tier card effective level with admin override

---

## v0.2.0 (2026-02-07)

### Added
- J Coin Shop with TutoringJay Featured Banner
- Settings screen moved to top banner navigation
- Word of the Day randomization on launch

### Fixed
- Home screen bleed-through in game mode screens

---

## v0.1.0 (2026-02-06)

### Added
- Ollama AI handwriting feedback in Writing Mode
- Vocabulary Mode (Game Mode 2) with 4 question types
- SRS-aware difficulty scaling in Writing Mode
- Word of the Day feature

---

## v0.0.1 (2026-02-05)

### Added (Android)
- Recognition Mode (Game Mode 1) — core kanji quiz gameplay
- Writing Mode (Game Mode 1b) — stroke-based kanji writing practice
- Camera Challenge Mode — ML Kit OCR kanji detection
- TutoringJay authentication (dual Supabase)
- User progression system (levels, XP, streaks)
- Achievement system
- Progress & Stats tracking
- Stripe subscription integration ($4.99/mo premium)
- Free user preview mode (daily trial limits)
- Admin detection for Jay's emails

### Added (iOS)
- iPad project foundation (SwiftUI + KMP bridge)
- GitHub Actions CI/CD for iOS builds (iPad + iPhone workflows)
- XCFramework builder for KMP modules
