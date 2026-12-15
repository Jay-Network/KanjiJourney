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

## Order of work

- Home keeps games and collection prominent. Browse, flashcards and kana reference sit inside a
  collapsed **Reference** disclosure, on web and iOS (Jay's admin request, 2026-12-14).

1. Home on all three (Android Main tab, iPad Home, website home), shown to Jay side by side at 390 px.
2. Then Study, Play, Collect, the round screens and results, in that order.
3. Dark mode comes back later as a second set of the same tokens.
