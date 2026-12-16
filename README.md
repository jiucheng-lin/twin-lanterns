# Twin Lanterns

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400) [![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jiucheng-lin/twin-lanterns/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400) [![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jiucheng-lin/twin-lanterns/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game, built for make.fun's
**"Make the best spot the difference game"**.

Four hand-painted-in-code scenes — a harbour at dawn, a tea house, a night
market and an observatory hill — each shown twice, side by side. The twin
hides 9–10 small changes: a lighthouse repainted, a cat missing an ear, a
sign that gained an S, a dome slit opened to the stars. Find them all
before the lanterns burn down.

Everything is drawn and synthesized in code — no image, font or audio
files, no network requests. It plays offline in a desktop browser from
static files, with mouse and keyboard.

## How to play

- **Click either picture** where it differs from its twin. A red ring and
  a green tick mark the find on both panels; a wrong click costs 5 seconds.
- **Combos** pay more for finds in a row; finishing early banks a time bonus.
- **Hint** (3 per scene) makes a lantern glow near one remaining difference.
- **Magnifier** (`Z`) zooms the picture under your cursor.
- Keyboard: arrow keys move the ring, `Enter` marks, `H` hints, `P` pauses.
- Scenes unlock in order and grow from 9 to 10 differences.

## Layout

- `game/` — the static game (`index.html`, `src/main.js` for play and UI,
  `src/scenes.js` for the four painted scenes and their differences,
  `src/audio.js` for the synthesized chimes).
- `screenshots/` — four real renders of the game (`?shot=cover|play|tea|win`).
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `serve.ts` — `node serve.ts` serves `game/` locally for a quick play.
