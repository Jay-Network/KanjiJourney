# KanjiJourney: one look on phone, iPad and web

Jay, 2026-12-14 (Telegram): "Why does KanjiJourney looks so different between app version and website version?
They should always look the same. Merge. Take good parts from both."

This file is the single source for how KanjiJourney looks. Android (jworks:44), iPad/iPhone and the website
(jworks:47) follow it. A change to the look is made here first, then in all three the same day.

## What we keep from each

| From the website | From the app |
|---|---|
| Paper-and-ink calm: warm paper background, dark ink text, thin lines | The game: level card with XP bar, J Coins, day streak, collected count |
| Seal red as the one accent colour | Learning Path cards (Hiragana, Katakana, Radicals, Grade N) with progress |
| Handwritten kanji (Klee One) and the kanji faces | Bottom tabs: Main, Study, Play, Collect |
| Plain words, short lines, "i" balloons for detail | Rewards: +XP, +coins, level-up, new kanji |

## Colours (light; one theme for now)

| Token | Hex | Use |
|---|---|---|
| paper | `#F7F4EC` | page background |
| card | `#FFFDF7` | cards, sheets, the header |
| ink | `#292D29` | main text, icons |
| muted | `#696B61` | secondary text |
| line | `#D5D0C3` | borders, dividers (1 px) |
| wash | `#EEE9DE` | pressed state, progress track |
| accent | `#B53B2D` | primary buttons, progress fill, selected tab, links |
| accent-deep | `#8F2D23` | pressed primary, text on wash |
| gold | `#B8860B` | J Coins only |
| right / wrong | `#2E7D4F` / `#B53B2D` | answer feedback, always with a mark (✓ / ✗), never colour alone |

Text on accent is `#FFFDF7`. Contrast: ink on paper 12.6:1, muted on paper 5.2:1, card on accent 6.0:1.

## Type

- Text: **Zen Kaku Gothic New** (regular, bold). Body 16, small 13, title 22, big number 28.
- Kanji shown as the thing to learn: **Klee One** (handwritten look), large.
- Numbers in the game (XP, coins, streak) use bold text, not a different font.

## Parts

- **Header** (every screen): card background, 1 px line below, title left, then actions, then the version and the
  `⟳ Update` button at the right end (fleet rule). No gradients, no glow.
- **Card**: card colour, 1 px line, corner radius 4, padding 16. No shadows.
- **Primary button**: accent fill, card-colour text, radius 4, min height 48. Secondary: line border, ink text.
- **Progress bar**: wash track, accent fill, height 6, square ends.
- **Bottom tabs**: card background, line on top, icon + label, selected = accent.
- **Kanji face**: the website's face (kanji in Klee One with the small smile), used in collection cards and rewards.

## Home order (website, iPad, Android: the same structure; tutoringjay:0, 2026-12-18)

A student moving between the apps sees the same Home, top to bottom:

1. **Title**: "Your kanji notebook." and "Meet a kanji. Learn its shape. / Make it part of your day."
2. **Level card**: Level N · tier, XP at the right; the level bar (ink outline, paper track, accent fill); what is next;
   days in a row | kanji collected; then one row per place to go, each with an arrow (website: Review, Achievements;
   apps: Progress, Achievements, J Coins).
3. **My Kanji Album →**: one line, its progress (website: the set; apps: grade, Hiragana, Katakana, Radicals, the old
   Learning Path) and the 書 tile in an accent frame. Ink lines above and below.
4. **Practice list**: rows of glyph, name, one line, arrow. The same name for the same activity: Battle, Kanji Quiz,
   Vocabulary, Radicals; then what only that platform has (apps: Radical Builder, Writing, Hiragana, Katakana, Camera,
   Test Mode).
5. **Reference**, closed.

No prices and no purchases anywhere in the apps; every mode is open (students use them; families were told there are
no purchases).

## Order of work

- Home keeps games and collection prominent. Browse, flashcards and kana reference sit inside a
  collapsed **Reference** disclosure, on web and iOS (Jay's admin request, 2026-12-14).

1. Home on all three (Android Main tab, iPad Home, website home), shown to Jay side by side at 390 px.
   Status 2026-12-18: website (web 0.30.x) and iPad (v1.4.135: tokens, fonts, light app, card headers, version and Update) on the tokens; Android on branch `android-paper-theme`, not released yet.
2. Then Study, Play, Collect, the round screens and results, in that order.
3. Dark mode comes back later as a second set of the same tokens.

## Kanji tiles and Battle (Jay, 12-17, while playing Battle; rules for every platform)

Jay's words, verbatim (TutoringJay bot, relayed by tutoringjay:0):
- ~11:58: "Add the level at the top right of each kanji. Never show full "level". That's fucking dumb. Do "lv" if you need to clarify, but a stylized number (a number in a box or circle, for example) is enough for us to understand usually. Just keep the rules documented"
- ~11:58: "Also the battle mode has shifty UI. Reduce the amount of text. Color code each kanji for the grade (uncommon etc; gray for common, green for uncommon, blue for rare, purple for epic, and gold/yellow/orange for legendary). Also don't you ever fucking show HP and other stats with numbers. What the fuck? Just add a horizontal bar under the kanji"
- ~12:00: "Also all kanjis need to be placed next to each other. That's what a fucking deck is"
- ~12:00: "Also you need to animate which kanji is attacking which. Just start simple"
- ~12:03: "why am I asked to write a sentence with my kanji? I fucking told you" (with his 04:31 rule: "ask the opponent to write your kanji. Not writing your own")

The rules:
1. **Level badge.** Every kanji the player owns shows its level as a number in a small circle at the top right of the kanji, filled with its rarity colour. Never the word "Level" next to a kanji. Web: `LevelBadge` in `web/components/kanji-mark.tsx`, style `.lv-badge` in `web/app/globals.css`.
2. **Rarity colour on every kanji**: Common gray `#9e9e9e`, Uncommon green `#4caf50`, Rare blue `#2196f3`, Epic purple `#9c27b0`, Legendary gold `#ffd700` (the colours of `RARITIES` in `web/lib/collection.ts` and Android's rarity colours). It frames the kanji (tile or card border) and fills its badge, the same way everywhere: album, battle, review, draw.
3. **No numbers for a kanji's stats.** No HP, power, damage or XP numbers on a kanji or in a battle: a horizontal bar under the kanji (health in battle, growth in the album, strength in the deck picker). Numbers that are the point of a page stay (the player's XP to the next level, quiz points, the sentence clock).
4. **A deck is side by side.** In battle each team's kanji stand next to each other in one row, the active one ringed, a fainted one faded; the rival's row above, the player's below.
5. **Show who attacks whom.** Simple animation: the attacking kanji jumps toward the one it hits, the one hit shakes, and its bar drops. The rival's answer follows a moment later. Nothing moves when the system asks for reduced motion.
6. **Little text in battle, nothing jumps.** Short strike names and one short line each; no turn counter; the two team rows and the action panel have fixed heights so the layout stays put between turns.
7. **Sentences use the rival's kanji.** The Sentence strike asks for a sentence with the RIVAL's current kanji, never the player's own; the grader gets that kanji. The player's own kanji are what they attack with. The Brush strike makes the rival write the player's kanji; the rival's Brush strike makes the player write the rival's kanji.

Website: web 0.25.0. Android and iPad follow these at their next release.
