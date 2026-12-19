# EigoJourney web changelog

EigoJourney (eigo.tutoringjay.com): English words for Japanese speakers, built from the KanjiJourney web engine with NEXT_PUBLIC_APP=eigo and VERSION_FILE=EIGO_VERSION (one codebase, jworks:47; the Android app and its word lists are jworks:45's).

## 0.3.3 — 2026-12-19

- Same build as KanjiJourney 0.38.1 (Brush ink; EigoJourney does not show Brush).

## 0.3.2 — 2026-12-19

- Same build as KanjiJourney 0.38.0 (Brush changes; EigoJourney does not show Brush).

## 0.3.1 — 2026-12-19

- /admin: the same Community card as KanjiJourney 0.37.0 (owner only).

## 0.3.0 — 2026-12-19

- Battle a friend on a word deck, as KanjiJourney 0.36.0: the winner's words go up a level. Its new labels are in English for now.

## 0.2.1 — 2026-12-19

- Word battle in Japanese with the English under it, from JDialogs (jdialogs:0, dlg-ad4765d3): 単語バトル, はじめる, 意味を選ぼう, あなたの勝ち！ and the rest.
- Practice: もう一度 / 覚えた sit over Again / Got it, so neither button wraps mid-phrase at 390 px (jayhub:31's 12-18 check).
- /admin says EigoJourney admin; the header's Admin link no longer vanishes for a moment on reload.

## 0.2.0 — 2026-12-19

- Words level up when a battle is won (Jay 12-19 00:03: "Let words level up when battle is won"): the same word battle on every deck, English A1 and A2 too. Its labels are in English for now; their Japanese comes from JDialogs.

## 0.1.3 — 2026-12-19

- Support this project (Jay 12-19 on the TutoringJay bot, to "Want the donation link added to the websites?": "Yes"): the same link at the end of Home's More from Jay row, with client_reference_id=eigojourney; hidden for Jay's students.

## 0.1.2 — 2026-12-19

- English A2: the next 1,980 everyday English words (jworks:45's list, Japanese checked by jdialogs:0; 20 left out on purpose: one offensive word and 19 first names, which are not vocabulary). The Brush guide change of KanjiJourney 0.33.0 rides along (EigoJourney does not show Brush). Home: each deck group sits closed behind its name, and deck practice picks level and side from two dropdowns in one row (Jay 12-19 00:28: "Don't clutter the UI").

## 0.1.1 — 2026-12-18

- English A1: the first 1,000 everyday English words (jworks:45's word list from the EigoJourney app, each with its Japanese term and reading checked by jdialogs:0), shown first as "English words" (英単語); no example sentences yet, on purpose (the list's examples follow rare senses). Three more subject decks: Japanese language terms, Biology, 3D modeling.

## 0.1.0 — 2026-12-18

- First version (Jay 12-18 20:2x: "Create eigo.tutoringjay.com"): Home with the JDialogs-checked word decks turned around (the Japanese term first, learn the English word): five TutoringJay subjects (physics, quantum physics, math, programming, English grammar terms) and six interpreting fields; practice 10 words Japanese first; the same Google sign-in through the JNM auth hub, the same game name and Friends page as KanjiJourney; the version and Update pair in the header; free, no prices. Japanese interface text from JDialogs with the English under it.
