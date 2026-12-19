# KanjiJourney Web changelog

## 0.38.1 — 2026-12-19

- Brush, finger and mouse ink: a sweep no longer ends in a full-width dot. The lift point sits on the last spot, and the iPad's finger model read it as "speed 0", the widest ink, so every finger はらい ended like a とめ (found in tutoringjay:0's live check 12-19). A point that adds no distance now keeps the width before it; a fast finger sweep ends at about half the width (the iPad finger model's range), a pen sweep tapers to a fine tip. Grading is unchanged (lib/calligraphy.ts fingerForces, tests/stroke-ending.test.mjs).

## 0.38.0 — 2026-12-19

- Brush uses the iPad app's calligraphy (Jay 12-18 18:58: "can't we use the actual calligraphy mode we developed for iPad mode?"). The ink follows the iPad brush's width model (BrushEngine.swift: pressure curve for a pen, speed for a finger, the brush's soft edge), so sweeps taper to a fine tip. A pen stroke's ending (とめ, はね, はらい) is read by a line-for-line port of the iPad's StrokeEndingDetector (velocity, direction and pressure profile, the same thresholds; 1 board unit = 7.34 pt of the iPad canvas). A finger or mouse stroke keeps the website's own reader, unchanged, because the iPad's is built on pressure and read finger sweeps as stops in our check. Not ported: Pencil tilt, dry-brush texture. lib/calligraphy.ts (ipadEnding, fingerEnding, brushWidths), tests/stroke-ending.test.mjs.

## 0.37.0 — 2026-12-19

- Owner page: a Community card at the top of /admin (tutoringjay:0's community plan, approved by Jay 12-18: "people signed in this week, battles between real players, friend links. Counts only from the hub, no tracker"). Last 7 days: people signed in on any of Jay's sites, battles between players and how many were word battles; all time: players, battles between players, friend links. One owner-only hub read, kanji_community_counts (013, jayhub:110, 12-19 04:18): plain counts, no names, test accounts never counted; anyone else gets nothing. components/community-card.tsx.

## 0.36.0 — 2026-12-19

- Battle a friend on a word deck (tutoringjay:0 dlg-2e0966ed, so Jay and a student can battle each other on the Quantum deck in class; Jay 12-19 00:03: "Let words level up when battle is won"). Signed in, a deck's Practice card has Battle a friend: pick a friend, five words are drawn, and you wait for them. The friend sees "<name> wants a word battle: Quantum" on the Friends page and presses Word battle. The hub (012_kanji_word_battles.sql, applied by jayhub:110 12-19 02:56) matches the two on the same deck and keeps the battle as a real-player match (kanji_matches, kind 'word'). Turn by turn each is asked one of their own words: right knocks out one of the friend's words, wrong loses the word asked; the 90 s timeout, Leave and the rest work as in a live kanji battle. The winner's five words go up a level. Decks travel as row numbers only (no free text). lib/word-battle.ts (friendAnswer, readFriendState), app/decks/[id]/friend-battle.tsx, lib/rival-cloud.ts, components/friends.tsx.

## 0.35.1 — 2026-12-19

- Header: while sign-in is being checked after a reload, the account link shows what it showed last time on this browser (Admin for Jay) instead of vanishing for a moment (jayhub:31's 12-18 check); the real answer replaces it.
- The admin page and its team chat name the app they are on (EigoJourney said KanjiJourney).

## 0.35.0 — 2026-12-19

- Words level up when a battle is won (Jay 12-19 00:03: "Let words level up when battle is won"). Word battle on every word deck: five words from the deck (Other words draws again) against five rival words from the same deck. Each turn asks one of your words, Japanese first or English first as chosen, with four answers: the right one knocks out a rival word, a wrong one loses yours and shows the right answer. Win, and every word in your deck goes up one level (words start at level 1, top level 10): the result shows Lv 1 → Lv 2 for each, and the deck list shows Lv beside every word that has won. Levels are kept in this browser for now (lib/word-battle.ts, app/decks/[id]/deck-battle.tsx, tests/word-battle.test.mjs).

## 0.34.0 — 2026-12-19

- Support this project (Jay 12-19 on the TutoringJay bot, to "Want the donation link added to the websites?": "Yes"): one plain link at the end of Home's More from Jay row, to the Stripe page Jay set up (the giver picks the amount), with client_reference_id=kanjijourney so the books can tell the sites apart; it opens in a new tab. Never on a practice, album, battle or reading screen (tests/support-link.test.mjs), and never shown to a signed-in student (an account with its own practice set; hidden until that is checked, and hidden if the check fails).
- Level dropdowns stay on one row at phone width: with practice sets there are three, and in 0.33.0 the third wrapped to a second line at 390 px; the boxes now shrink (long names end in …) instead.

## 0.33.0 — 2026-12-19

- Levels as dropdowns (Jay 12-19 00:28: "Instead of listing all levels next to each other, make a dropdown for each category. Don't clutter the UI, especially the top"): Album, Battle, Quiz and Browse show one compact row with a closed dropdown per category, School grade, Practice sets (only when the account has any) and JLPT; the one holding the current level shows it (components/level-select.tsx, native selects, 44 px, touch and keyboard). Deck practice: level and side first are two dropdowns in one row. The Decks page and EigoJourney's Home keep each deck group closed behind its name.
- Brush guide from a real calligraphy typeface (Jay 12-18 18:58: "the background guide image must be from actual calligraphy set. The current one has the Harai ends looking like Tome, which is misleading"): the grey guide under the ink is now the kanji in Yuji Syuku, a brush-written 楷書 typeface (© 2021 The Yuji Project Authors, SIL OFL 1.1), so はらい taper, とめ stop and はね flick as a brush leaves them. scripts/brush-guides.py draws each of the 2,974 kanji into KanjiVG's 109 box (checked: the stroke lines run inside the brush strokes, so stroke checking is unchanged); data/kanji/brush-guides.json.gz, served one kanji at a time by /api/brush-guide. If a guide cannot load, the old stroke lines guide. Licence linked in the Brush i note.
- Home: EigoJourney (eigo.tutoringjay.com, English words for Japanese speakers) is first in the More from Jay row (tutoringjay:0 12-18 23:5x). EigoJourney's own Home links back to KanjiJourney, Books and the Tuesday dinner.

## 0.32.2 — 2026-12-18

- Word Decks: three more TutoringJay subjects, checked by jdialogs:0 from the subject agents' lists: Japanese language terms (129), Biology (150, with 顕性/潜性 for dominant/recessive) and 3D modeling (141; most 3D words stay in katakana in Japanese, so fewer kanji cards). The subject list is complete. Deck rows now key on term and English together (EigoJourney's English decks repeat some Japanese terms).

## 0.32.1 — 2026-12-18

- App icon 旅路 (tabiji) from jworks:81's kit (Jay asked 18:19 for icons on every app, approved the set 20:50; dlg-4deb5478): apple-touch-icon (180), favicon (ico 16/32/48 and a 32 px png), web manifest (app/manifest.ts) with 192 and 512 icons and a 512 maskable one, display standalone, paper background. Replaces the default Next.js favicon; the site served no icon before.
## 0.32.0 — 2026-12-18

- Word Decks (Jay 12-18 18:44: "prepare advanced decks for categories ... <student> and I want to learn physics terms. Especially quantum."): /decks lists them; Physics (149 words in 11 sections), Quantum physics (62 words in 6 sections), Math (143), Programming (144) and English grammar terms (150), plus six JDialogs interpreting fields (Semiconductors 88, Embedded systems and automation 67, Medicine: clinical 71, Medical devices and life science 50, Manufacturing, robotics, 3D printing 56, Business, board and finance 61), in two groups, basic to advanced, each word with its reading, English and level; terms, readings and levels checked by jdialogs:0, then reviewed by the physics tutor (tutoringjay:4). Practice 10 words at a time, Japanese first or English first (rows are direction-neutral, ready for EigoJourney). Each kanji in a word links to its own card (/kanji/<kanji>): meanings, readings, strokes, its school grade, how it is written, a link into the album and the deck words that use it. Home: a Word Decks row, and a small "More from Jay" row with Books and the Tuesday dinner (Boston J Lounge), Jay's community plan, rung 1.

## 0.31.0 — 2026-12-18

- Kanji by school grade (Jay 12-18 18:44, "Can't we organize kanjis based on how Japanese people learn them?"): the Album, Battle, Home, Kanji Quiz and Browse now follow Grade 1 to Grade 6 (the 1,026 教育漢字) and then Junior high (the rest of the 2,136 常用漢字), most common kanji first within each grade. JLPT N5 to N1 stays as an extra row for anyone who wants it (Jay 18:5x). Grade 1 comes with the page; the other grades and JLPT levels load when opened. Battle's deck and Review cover every kanji a player caught, in any grade. Earlier N5 progress stays (one main collection); the remembered album choice starts again at Grade 1. Students' own practice sets are unchanged.

## 0.30.3 — 2026-12-18

- Example sentence stock (Jay 12-14, a sentence stock for each kanji): batches N5-02, N5-03 and N5-04 checked by jdialogs:0 imported with scripts/import-sentences.mjs (83 sentences, 0 skipped). The stock now holds 113 sentences for 40 N5 kanji (was 30 for 10); album cards show them.

## 0.30.2 — 2026-12-18

- Home level card: Review and Achievements are two full rows again; they had run together on one line ("Review5 kanji today →Achievements3 of 19 →"). A global link rule sat outside the CSS layers and beat the links' own display class; it now lives in the base layer (BUG-037). The radicals "All radicals" link and the owner page's "Open" link get their intended full rows too.

## 0.30.1 — 2026-12-18

- Battle stamps in Japanese (jdialogs:0, 12-18: as one child says it to another in a friendly game): よろしく！ (Hi!), ナイス！ (Nice one!), 見ててね！ (Watch this!), いい勝負だったね！ (Good game!). Each button shows the Japanese with the English below; the rival sees both.

## 0.30.0 — 2026-12-18

- Battle a friend's deck (the last part of the friends plan approved 12-18 via tutoringjay:0). Battle on a friend now also offers "<name>'s deck" (their last battle deck, at their levels), picked first when the friend is not online. The computer plays it like Lantern. Afterwards the friend gets one note (006's kanji_report_deck_battle), shown once on their Friends page: "<name> battled your deck and won!" or "... and your deck won!" (kanji_take_news). No words are sent; the note is built on the friend's screen.

## 0.29.0 — 2026-12-18

- Friends page at /friends, linked from Battle (Jay 12-14: "add others as friends so they can battle with real people and make friends"; plan and picture approved 12-18 via tutoringjay:0). It shows your game name (Change picks another from the lists), your friend code (New code stops the old one), and Add a friend by code, with a plain answer for every case: wrong code, own code, already friends, too many tries. Requests to you have Accept and No, and requests you sent can be cancelled. Your friends show their last battle deck and a green dot when they are online now. Remove asks once.
- Battle a friend live: Battle on a friend opens Battle with "Your friend <name>" picked first, and Start battle calls them. The friend sees "<name> wants to battle!" on their Friends page and presses Battle back; then it is the same live battle as with any real player. The hub's 010 (jayhub:110, live 14:33): kanji_find_friend waits for that friend only, kanji_battle_calls lists friends waiting for you, and Find a rival never takes a player who is calling a friend.
- Every battle start publishes the deck your friends see (kanji_set_deck).
- Kids' rule closed at the hub (011, jayhub:110, 14:36): a blocked player can't send a friend request by code.
- The owner's Album and Battle open on N5, not on a student's set (a student still opens on his own set). Found by jayhub:31's real two-account battle on 0.28.1, which matched in seconds and played through Brush strike, block, leave, result and friends.

## 0.28.1 — 2026-12-18

- iPad page: a practice set goes to the iPad app in parts, each link under 1,900 characters ("Open part 1 of 3 (180 kanji)"); the app skips kanji it already has, so tapping every part is safe. Found by the simulator import of the 433-kanji set (run 50351564545 attempt 2): the one 4,376-character link arrived cut to its first 2,047 characters, 202 kanji (BUG-036). lib/import-link.ts with tests.

## 0.28.0 — 2026-12-18

- Battles with real players (Jay 12-14 and 12-18 12:14, via tutoringjay:0: "Isn't the whole point to battle with real people, let players make friends, and grow our community?"). On Battle, "A real player" is the first rival (picked first when signed in). Start battle: a signed-in player picks a game name once (two fixed word lists, never typed, never a real name), then Find a rival matches them with any other player online now (open to everyone by default, Jay's call). Guests are asked to sign in.
- The battle runs on both screens with the same strikes: the Sentence strike uses the rival's kanji and goes only to the checker (the rival sees the hit or the miss, never the sentence); the Brush strike makes the other player write your kanji on their own screen to block it. Turns are taken in turn; the hub takes a move only on that player's turn and at the version they read (007), and a player quiet for 90 s on their turn loses.
- Kids' rules: the only words players send each other are four stamps (Hi!, Nice one!, Watch this!, Good game!); every rival can be reported (unkind, cheating, something else) or blocked, and a blocked player is never matched again; after the battle both can tap Add friend, and they become friends only when both did. The owner's hub lists every match and report (kanji_matches_admin, kanji_reports_admin).
- Parts shared by computer and live battles moved to components/battle-parts.tsx; the live rules are lib/live-battle.ts (tested), the hub calls lib/rival-cloud.ts. After a live battle the deck grows like after any battle, in the one main collection.
- Correction to 0.27.1: 744 kanji were added to data/kanji/extra.json (757 is the file's total).

## 0.27.1 — 2026-12-18

- Practice sets grow with the notebooks (Jay 12-18 13:04, via tutoringjay:0: "we should keep their set separate and growing as we keep writing on JayBoard"). scripts/grow-set.mjs adds the new kanji in one grow file (jworks:154's daily notebook reader writes it) to its set on the sign-in hub through kanji_sets_grow (009: append-only, single kanji, an existing set, at most 100 a call, gated by a job key read from a registry file and never printed). The site needs no release when a set grows.
- Dictionary data: 757 school (jouyou) and name (jinmeiyou) kanji that were missing are added to data/kanji/extra.json (meanings and readings from KANJIDIC2, EDRDG, CC BY-SA 4.0; stroke paths and types from KanjiVG r20260714 where they match the stroke count; 89 have no stroke paths and can be read but not written). 29 old-form variant code points without English meanings were left out. Server data only: /api/kanji serves a player's own set kanji from it.
- Tests: the question pool is N4 plus the first 13 extra kanji.

## 0.27.0 — 2026-12-18

- One main collection (Jay 12-18 13:04, TutoringJay bot via tutoringjay:0 dlg-ce4e9861: "we should keep their set separate and growing as we keep writing on JayBoard, but can't we have them grow their main KanjiJourney deck including those in their set?"). The practice set stays its own tab, private to its student. A kanji caught in it counts in the player's main collection: every set shows it at its best progress anywhere (lib/main-collection.ts, readMain), so a kanji caught in a practice set that is also in N5 shows as caught in N5 at the same level.
- Home: XP, Kanji collected, Achievements and the per-set bars count each kanji once, from the main collection (before, a kanji in two sets counted twice).
- Battle: your deck offers every kanji you caught, in any set; the rival's team still comes from the set tab you are on. After a battle each kanji's growth is saved to a set that holds it.
- Live battles with real players move to 0.28.0.

## 0.26.1 — 2026-12-18

- Practice sets are private (Jay 12-18 13:02 and 13:07, TutoringJay bot via tutoringjay:0 dlg-ce4e9861: "Make sure <student> doesn't see the other student's set, and vice versa. Only I see everyone's"; "<student> signs in and sees his set, period"). A set shows only to its student's own Google sign-in and to the owner; guests and everyone else see N5 only. No links or tokens.
- The set lists left this site and repo (data/practice-set-a.json, data/practice-set-b.json and lib/practice-sets.ts removed). They live on the sign-in hub in kanji_sets (jayhub:110's 008, live 13:13): kanji_my_sets answers a signed-in account its own sets (only for a confirmed Google sign-in at that address) or every set to the owner. Pages carry N5 only; the screens (Home, Album, Battle, Review, the iPad page) add the player's own sets after sign-in (lib/private-sets.ts, components/use-private-sets.ts) and fetch their dictionary data from the new /api/kanji (public kanji data; the request names no set or player).
- Owner page: Practice sets, each with its student's Google address and kanji count (kanji_sets_admin, owner only).
- A link or an old saved pick naming a set the player may not see opens N5.
- The hub's kanji_* functions are forwarded by one rule (all answer only about the caller or only to the owner).

## 0.26.0 — 2026-12-18

- Notebook practice sets (Jay 12-18 ~12:00, TutoringJay bot via tutoringjay:0 dlg-0f7b96c0: a deck each student can practice "From his JayBoard notebook", "Make it selectable", the same sets in the owner's account). Lists from tutoringjay:1 (every kanji up to each notebook's latest page, notebook order): Practice set A = 433 kanji (all 187 before are kept, so nothing caught is lost), Practice set B = 27 kanji (new). Public names stay letters (student-name guard).
- The sets live in one list (lib/practice-sets.ts) used by Home, Album, Battle and Review; the album page now builds its sets with albumSets() like Battle.
- The set picked on the Album or Battle tabs is remembered in this browser and opens next time on both pages (lib/set-choice.ts, key kanjijourney-set-v1); a link can name one: /album?set=practice-set-b.
- Seven kanji the web had no data for (栃 誰 阜 蹴 垓 孝 撫) added to data/kanji/extra.json: meanings and readings from KANJIDIC2 (EDRDG, CC BY-SA 4.0), stroke paths and stroke types from KanjiVG r20260714, so they can be written and brushed.
- The iPad one-tap page (/ipad) now adds the 433 kanji of Practice set A.

## 0.25.0 — 2026-12-17

- Jay 12-17 ~11:58-12:03 while playing Battle (via tutoringjay:0 dlg-27218ac7; his words and the rules in docs/DESIGN.md "Kanji tiles and Battle"):
  - Sentence strikes use the RIVAL's current kanji (prompt, cue and grader), never the player's own.
  - Each team's kanji stand side by side in one row (rival above, player below), the active one ringed, fainted ones faded, a health bar under each.
  - Simple attack animation: the attacker jumps toward the kanji it hits, the one hit shakes, its bar drops; the rival's answer follows; off with reduced motion.
  - Level badge: a number in a circle at the top right of every owned kanji (album cards, battle, deck picker, review, draw), filled with the rarity colour; never the word "Level".
  - Rarity colour on every kanji: gray, green, blue, purple, gold (RARITIES).
  - No HP, power, damage or XP numbers for a kanji: bars under the kanji (health, growth, strength). Strike lines say who hit whom, not how much.
  - Less text in battle (short strike notes, no turn counter) and fixed heights for the team rows and the action panel, so nothing jumps between turns.

## 0.24.1 — 2026-12-17

- Sentence stock: batch N5-01 complete, 30 of 30 checked by jdialogs:0 (3 each for 日 一 国 人 年 大 十 二 本 中), replacing the 21-row first import (tutoringjay:0 12-17 08:37). data/example-sentences.json rebuilt from that batch with scripts/import-sentences.mjs.

## 0.24.0 — 2026-12-17

- Placement test at /placement (Android's placement test on the web; the last item of the gap list for Jay's 12-15 "Can you update the web version?"): Hiragana, Katakana, then kanji N5 to N1 (the web sorts kanji by JLPT level, so these replace Android's school grades). Five four-choice questions a stage (kana: the reading; kanji: the meaning), 4 right passes, the first stage missed ends the test. The result names the level, lists each stage, and links to the Kanji Quiz one level above (kana only: N5). Saved in this browser (kanjijourney-placement-v1). Linked from the Kanji Quiz start ("Not sure which level? Find your level"). Rules in lib/placement.ts with tests.

## 0.23.0 — 2026-12-17

- Review at /review (Android's spaced-review flashcards on the web; gap list for Jay's 12-15 "Can you update the web version?"): the kanji the player caught in the album come back on a schedule. Front: the kanji; tap: meaning, readings and a checked example sentence when the stock has one. Again (back today, at the end of the session), Good (one box up), Easy (two up); boxes wait 0, 1, 3, 7, 14, 30, 60 days. Due cards first (most overdue first), then up to 5 never-reviewed kanji a day, at most 15 a session. States in this browser (kanjijourney-review-v1). The Home level card shows "Review: N kanji today" or "All caught up"; review time counts as study time. Rules in lib/srs.ts with tests.

## 0.22.0 — 2026-12-17

- Example sentences on album cards (Jay 12-14 15:46 sentence stock, via tutoringjay:0 12-17): each caught kanji with stock shows one checked example sentence and its English; a different one each time the album opens, and a tap shows another. Only rows with checked_by set (jdialogs:0 checks them; rejected rows are never fixed here) come in through scripts/import-sentences.mjs into data/example-sentences.json, duplicates skipped. First batch: 21 sentences for 9 N5 kanji (batch-n5-01-checked); later batches are one import + one release each.
- Home level card: "Achievements 1 of 19" gets its missing space (tutoringjay:0).

## 0.21.0 — 2026-12-17

- Jay 12-14 09:21 (relayed by tutoringjay:0 12-17): "We should reward the player for longer daily streaks. Also show them how much they studied, and give milestones so they can draw more rare kanji when a milestone reached."
- Study time: the Home level card shows "Studied today" and "last 7 days". Counted in this browser (kanjijourney-study-v1) in 15-second steps, only on a practice page (album, quiz, battle, radicals, vocabulary, browse, kana), with the tab in front and a touch or key in the last minute (components/study-clock.tsx in the layout).
- Milestone draws: every achievement earned (day streaks of 3, 7, 30 and 100 among them) is a milestone, and each one makes one album draw pick from the rarest kanji not caught yet in that set; the draw says "Milestone reached! Drawing a rarer kanji". When only Common kanji are left, the usual draw decides and the milestone stays for later. Used milestones are counted in kanjijourney-milestones-v1. No coins. Rules in lib/milestones.ts and lib/study-time.ts with tests.

## 0.20.0 — 2026-12-17

- Build a kanji at /radicals/build (Android's Radical Builder on the web; gap list for Jay's 12-15 "Can you update the web version?"): a kanji's meaning and reading are shown, the player picks its parts from 8 choices (its own parts plus decoys), the kanji appears when every part is found. Five N5/N4 kanji a round, only kanji with 2 or 3 known parts (data/relationships/kanji-radical.json), never one that lists itself as a part. Wrong picks are marked and counted. Linked from the Radicals page; the Home row now reads "Build kanji from their parts." Rules in lib/radical-builder.ts with tests.

## 0.19.0 — 2026-12-17

- Achievements at /achievements, linked from the Home level card ("Achievements 4 of 19"): the Android app's list (AchievementsViewModel: XP 100/500/1,000/5,000, levels 5/10/20, kanji mastered 10/50/100, days in a row 3/7/30/100, sessions 10/50/100, perfect 1/5), counted from what this browser keeps: album XP and levels (a kanji at Level 5 counts as mastered), days played (longest run) and the Kanji Quiz record (finished quizzes; a new perfect-quiz count starts now). Progress only: no coins, nothing to claim. Android's 500 and 1,000 mastered-kanji goals are left out (the web sets hold 267 kanji). Rules in lib/achievements.ts with tests.

## 0.18.0 — 2026-12-17

- Battle turns are sentences (Jay 12-17 04:31: "I want battle mode to be about making sentences on the spot within time limit. Not answering boring quizzes. ... I need sentences evaluated live by Gemma during a battle mode too"). The Sentence strike replaces the meaning and reading questions: type a Japanese sentence that uses your current kanji within 45 seconds (its meaning and readings are shown as a cue). Time out = a miss.
- Grading is one swappable step (lib/sentence-battle.ts, lib/sentence-grader-server.ts): code checks first (uses the kanji, Japanese script only, a whole sentence, under 60 characters), then Gemma through this site's server: POST /api/battle/grade -> jworks:154's grader (KANJI_GRADER_URL, default http://172.19.0.1:11452 on n8n_web; only the kanji and the sentence are sent). A correct sentence hits for 1.25x, up to 2x when Gemma rates it natural; a wrong one misses and shows Gemma's meaning and a better way. When the grader is cold, down or slower than 6 s, the turn says "Gemma could not check this one live" and a sentence that passed the code checks counts as a basic hit: no made-up grade. A battle start calls /api/battle/warm (a cold model takes about a minute). 20 grades per client per minute.
- The Brush strikes from 0.17.0 stay. While blocking the rival's Brush strike, only the hit and the call show above the pad, so Block stays in reach.

## 0.17.0 — 2026-12-17

- Battle, Jay 12-17 04:31 (via tutoringjay:0): "Brush strike in the battle mode should ask the opponent to write your kanji. Not writing your own. Also it should only happen once." The Brush strike now asks the rival to write the player's kanji: stronger rivals write better (Sprout 45%, Lantern 65%, Storm 85% of the time); if the rival fails, the strike lands for double power. Each side has one Brush strike per battle. The rival uses its own once its kanji is at half health: the player writes the rival's kanji from memory of the card, no outline (the site's free-hand check, pass at 80), to block it; "Can't draw? Take the hit" keeps a player without a pointer moving.
- Meaning and reading strikes can now be used every turn, with a new question each time (the brush no longer being unlimited, they keep every battle finishable). The no-drawing "Recall strike" is gone: the player's Brush strike needs no drawing now.
- Both teams use only kanji with stroke data, since each side may have to write the other's kanji.
- Next (same order): battle turns become making sentences on the spot against a timer, checked live by Gemma.

## 0.16.1 — 2026-12-17

- Home: the album row shows a progress bar per set (N5, Practice set A: kanji caught of the set), the web's version of the Android Learning Path, without adding rows to Home (Jay 12-14: keep the main panel uncluttered). Android's kana path cards are not copied: the web has no kana game yet, only the Kana Reference under Reference.

## 0.16.0 — 2026-12-17

- Home: a level card like the Android Home's, without coins (Jay 12-11: no J Coin as reward bait). Player level, XP and title use the Android rules (XP for a level = level x level x 50; titles Newcomer to Master from shared-core LevelProgression). On the web a player's XP is everything their kanji have grown in the album (training, writing, battles), across both sets. Shows XP to the next level, the day streak and the number of kanji collected.
- Day streak: every saved practice (album, challenge, battle) and every finished quiz marks today in this browser (kanjijourney-days-v1); a streak that ended yesterday still counts until today is over. Rules in lib/player.ts with tests. The day list stays in this browser for now (not part of the album sync).

## 0.15.0 — 2026-12-17

- Owner page: a Students section (Jay 12-16: "on the admin dashboard of all my websites and apps, I should be able to add new students, edit their info, and organize them"). Add a student by name and Google email (an existing account with that email is reused), edit name, group and note, move a student up or down inside their group, archive and restore (there is no delete). Shows each student's sign-in state. Data and checks live on the JNM Auth Hub (jayhub:110's migration 005: students_admin_list / _add / _update, owner-only through kanji_is_owner()), called with the owner's own sign-in; the site forwards only those three functions (next.config.ts). Pure rules in lib/students.ts with tests; no student names in this repo.

## 0.14.0 — 2026-12-17

- Kanji Quiz writing bonus (Jay, admin chat 12-14: "Can we have higher score questions at the end of each quiz that involve writing? One is guessing the stroke order, another is writing free form"). After the ten choice questions come two writing questions about two different kanji from that quiz: "Write the strokes in order" (trace it on an unnumbered outline, each stroke in its order and direction; 25 points) and "Write from memory" (a blank square with its meaning and reading; 40 points; the kanji with fewer strokes). Choice questions stay 10 points: the most is 165. Same words and points as the Android quiz.
- Each writing question has Undo stroke, Clear drawing, Check answer and Skip. A miss shows the kanji. Results show points out of the maximum, then correct answers and accuracy, and list both writing questions in the review.
- Grading: stroke order needs every stroke in place, in order and direction (lib/quiz-bonus.ts gradeOrder); free writing uses the site's free-hand check (pass at 80), which allows a moved or resized drawing. Quizzes with fewer than two kanji that have stroke data skip the bonus and stay out of 100. Quiz progress counts the ten choice questions as before.

## 0.13.0 — 2026-12-17

- New: Battle mode v1 at /battle, with an entry on Home (Jay 12-16: "I need battle mode with decks"; 12-14: "practice battling with AI at different levels, by picking kanjis as their team"). The player picks a deck of up to three kanji from their own album (N5 or Practice set A; the strongest are offered first) and one of three original rivals: Sprout (easy), Lantern (medium), Storm (hard).
- Every strike is a kanji question. Meaning strike and Reading strike ask about the rival's kanji and land once on each; Brush strike is writing your own kanji stroke by stroke on its outline, for double power, and never runs out. A wrong answer misses and shows the right one.
- For a player who cannot draw (keyboard, screen reader): the Brush screen offers a reading question about their own kanji instead, at half the brush's power, so every battle can be finished.
- Level and rarity shape health and power (same rarity and level rules as the album). After a battle every deck kanji grows: 15 XP for a win, 5 for a loss, saved to the album and synced like any other practice. No coins.
- Rules are in lib/battle.ts with unit tests; lib/quiz-bonus.ts (stroke-order and free-writing grading for the coming quiz bonus) is included with tests but no quiz screen uses it yet.
- Not in v1: friends and battles between real players.

## 0.12.2 — 2026-12-14

- Version marker for the private admin-chat routing release, deployed separately by the hosting owner (chat handoff ec7ec93). Retains the Brush and quieter Home changes from 0.12.1. This entry is not proof that the service release is live.
- Add inactive sentence input/feedback validators and synthetic boundary tests. No sentence-practice screen, endpoint, model grader, or grading-quality claim is enabled.

## 0.12.1 — 2026-12-14

- Integrate the existing Brush calligraphy mode: unlock at kanji level 2, check stroke endings, and show a stylus note on unsupported input. Includes the quieter Home with Browse & Flashcards and Kana Reference under Reference.

## 0.11.2 — 2026-12-14

- Home: move Browse & Flashcards and Kana Reference out of the main activity list into a collapsed Reference section. The existing pages and saved progress remain available.

## 0.11.1 — 2026-12-14

- Admin chat is one conversation about the whole app (Jay 12-14 04:1x: "Why does the KanjiJourney agent chat involve device specific agents only? I want to talk about the app in general of course. Both versions need to be synchronized"). No device choice: every message goes to both KanjiJourney agents (Android, iPad + website), who answer together and keep both versions in sync. Heading "Talk with the KanjiJourney team".
- The empty 404 also carries X-Content-Type-Options: nosniff (jworks:17's re-review).

## 0.11.0 — 2026-12-14

- Public "What's new" (Jay 12-14 07:01, via tutoringjay:0 dlg-47e1a6f8): tapping the version number in the header opens /updates, one entry per version, newest open, tap to expand. Player wording lives in data/updates.json; a test keeps it in step with this file version for version and refuses agent ids, tool names and internal words.
- Owner check is stricter (jayhub:110's 004 on the Auth Hub, live 08:13Z): kanji_is_owner() now reads the database's own user and requires a confirmed Google identity and a current Google session; it no longer trusts the email claim alone. Versioned here under Jay's 12-14 rule.

## 0.10.3 — 2026-12-14

- Admin chat route, fixes from jworks:17's independent review of 0.10.2 (dlg-683ff4a1): the Auth Hub URL and anon key are read as literal process.env names, so Next bakes them in at build (0.10.2 read them through an alias and would have answered 404 to everyone, Jay included; checked in the built server chunk). Only the four calls pass ("" GET, stream GET, reply POST, read-all POST); every other path or method, PUT/PATCH/DELETE/OPTIONS included, is an empty 404. The public owner address counts only when confirmed and signed in with Google; other owners only by kanji_is_owner(). A token that is not a JWT never reaches the Hub. Answers are always application/json with nosniff; only the after/limit query keys pass; size is checked before buffering. The panel tells an upstream error from "signed out". 68 tests.

## 0.10.2 — 2026-12-14

- Admin: talk with the app's agents inside the app (Jay 12-14 01:19: "I need agents whom I can talk to inside the app"). The "Talk with the app's agent" link to jworks-3d.com is replaced by a chat panel on /admin: choose Website + iPad (jworks:47), Android (jworks:44) or both, write, Send; each agent's reply appears under your message (refreshes every 15 s). "Tell the agents what happened" on a failed test jumps to it.
- Server route /api/admin/agent-chat checks the owner on the server (Auth Hub user + kanji_is_owner(), same rule as the page) and forwards to the private kanji-agent-chat service (jworks:17) with its key file, read per request and never sent to the browser. Anyone else gets an empty 404. Unset AGENT_CHAT_UPSTREAM_URL / AGENT_CHAT_UPSTREAM_SECRET_FILE: the panel says "Chat is not connected yet". 5 new tests (63 in all).

## 0.10.1 — 2026-12-14

- Admin page also opens for jay@tutoringjay.com.
- Please test, item 1: sign in with any of your Google accounts.

## 0.10.0 — 2026-12-13

- /ipad: one short https page with one button that opens the KanjiJourney iPad app and adds the 187 kanji of Practice set A, for a student whose link arrives by text or email (a 1,916-character kanjijourney:// link is not tappable there). The link is built from data/practice-set-a.json in the same form as the simulator run that imported all 187. A plain line covers the app not being installed yet. Not indexed by search engines; no names.
- Admin accepts either of Jay's Google accounts (jayhub:131, 12-13 16:35): besides the public business address, the owner list lives only in the Auth Hub (kanji_is_owner(), applied by jayhub:110), which the page asks once after sign-in; the site forwards that one function. The repo holds no private address.

## 0.9.0 — 2026-12-13

- Signed in, the album follows the player to every phone: caught kanji, levels and the challenge bar are saved to their account (the kanji_progress table on the JNM Auth Hub, applied by jayhub:110 from jayhub-mac:110's SQL). Phones merge, never overwrite: each kanji keeps its higher level and XP; the bar comes from the phone that drew and played more.
- Admin: Works / Doesn't work on each Please-test item, saved with the time; Jay's own todos (add, mark done, reopen). Only jay@jayismocking.com can read or write them (row-level security).
- The site forwards only this app's three tables to the Auth Hub, not its whole data API.

## 0.8.1 — 2026-12-13

- Word levels now come from Jonathan Waller's JLPT lists (tanos.co.uk, CC BY), matched by word and reading: 6,152 words carry a level (日本 had shown N2, 同日 N5). The other 18,990 words have no level and leave the N1-N5 lists; they stay available as example words. The vocabulary page's i note credits the source and says levels are estimates.
- Example words on kanji cards follow the new levels (母 shows お母さん, 食 shows 食べる). JDialogs checked all 123 changes and chose 9 by hand (東京 for 京, 子供 for 子, 自分 for 分 and others); 両替 now reads "currency exchange".

## 0.8.0 — 2026-12-13

- Sign in with Google (Jay 12-13), the same popup sign-in as TutoringJay Books, through the JNM Auth Hub. No account is needed to play; the header shows Sign in, Account or Admin.
- /admin, only for the site owner: a "Please test" list, the todos, and a link to talk with the app's agent (jworks-3d.com chat). Anyone else signed in sees that the page is for the owner. Saving test results, todos and albums across phones waits for three Auth Hub tables.

## 0.7.0 — 2026-12-13

- Free hand (part 4, built by jworks-codex:0, finished and released by jworks:47): after a guided write with no corrections, a blank practice square unlocks. The browser fits the drawing to the kanji's size and place, then grades stroke count, order, direction and shape, with a score and concrete findings; a fixed tip shows at once. In-house model wording stays in shadow behind a code check until its blind record is live (jworks:20's free-agent rule); one call at a time, 120 an hour, 5 per visitor a minute, 8 s timeout.
- A draw cannot start twice: a second back or Escape press during Drawing no longer gives two kanji for one bar (jworks:44's review).

## 0.6.0 — 2026-12-13

- New kanji now come from challenges (Jay 12-13): short rounds of 5 mixed questions (meaning, reading, which kanji, complete the word) on kanji the player already has, with the ones they missed coming back more often.
- A bar fills from both rounds played and points earned (right answer 10, written kanji 20, word said 10); each new kanji needs a little more. A full bar draws a new kanji: a few seconds of shuffling notebook cards, a seal stamp, then the card turns over.
- The draw picks a kanji slightly above the player's level: the album's kanji are ranked by school grade, then frequency, then strokes; the pick is one of the 3 uncaught kanji ranked just above the average rank of the kanji the player has (a new player gets one of the 3 easiest). Replaces Meet a wild kanji; saved albums stay.

## 0.4.2 — 2026-12-13

- Read a caught kanji in the first matching Books story, showing its existing title, reading and page.
- Load the story index only when the speaking panel opens; share it in memory for an hour and preserve HTTP caching. Fall back to the intermediate shelf when no match is available or the four-second request fails.

## 0.4.1 — 2026-12-13

- Prefer example words made entirely of kanji at the card's level or easier, without changing vocabulary data.

## 0.4.0 — 2026-12-13

- Hear and say an existing example word on caught cards where the browser supports Japanese speech.
- Open Books from a caught card; keep its destination in one place for the forthcoming story links.
- Give calm growth feedback instead of visible experience points. Saved albums and levels stay intact.
- Explain the browser speech service behind the info control; save no recording or transcript on this site.

## 0.3.0 — 2026-12-13

- Write caught kanji by finger, with stroke order, direction and shape checked locally. Complete a character for +20 XP.
- Use a paper-and-ink notebook design across every activity, with locally bundled Klee One and Zen Kaku Gothic New fonts.
- Keep existing albums and quiz progress; put supporting details behind info controls.
- Credit KanjiVG stroke data and include the font licences.

## 0.2.1 — 2026-12-13

- Keep every question unambiguous when kanji share a meaning.
- Hide dictionary separators in reading choices.

## 0.2.0 — 2026-12-13

- Collect N5 and Practice set A kanji in a browser-saved album.
- Catch a wild kanji with three correct answers; train caught cards up to level 10.
- Match the apps' rarity, colours and experience rules with original CSS faces.

## 0.1.1 — 2026-12-12

- Move the existing web demo and learning data into the canonical app repository.
- Add the shared version and Update header to every learning page.
- Prepare the phone layout and a standalone server for the public guest experience.
