[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/pergijauheg/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/pergijauheg/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Dash — A Turkey Escape

A complete, original turkey escape game that plays offline in a desktop browser
from its own static files. Built for the make.fun bounty
[Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01).

Thanksgiving is coming and the farmer wants you for dinner. You are the turkey.
Outrun the farmer, jump the fences, hay bales, pumpkins and the dreaded oven,
dodge the carving knives falling from the sky, grab corn and golden feathers,
and reach the forest 1200 metres away to escape.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server — `node serve.ts` serves it on http://localhost:8080). No network, no
build step, no downloads.

| Control | Action |
| --- | --- |
| Space / ↑ / W / click | Jump (press again mid-air for a double jump) |
| ↓ / S | Slide under the falling knife |
| P | Pause |
| M | Mute / unmute the synthesized sounds |
| R / Enter | Restart from an end screen |

- **Score:** 1 point per metre survived, +50 per corn cob, +100 per golden feather.
- **Lives:** 3 hearts. Every stumble costs a life and lets the farmer close in.
- **The farmer:** the gap behind you is your real health bar. Run clean and it
  opens up; stumble and he gains on you. If he reaches you, you are caught.
- **Escape:** survive 1200m and you reach the forest — you win.
- **Caught:** lose all 3 lives, or let the farmer catch you, and it is dinner time.

## Files

- `game/index.html` + `game/src/*.js` — the whole game, plain ES modules, no
  libraries. Canvas art and Web Audio sounds are all generated in code.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` (`MAKEFUN_OUTPUT_DIR` stands in
  for `/output` outside the grader).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — 4 real renders of the game running in Chrome.
- `serve.ts` — a tiny static server for local play-testing.

## Screenshots

Deterministic renders of the game's own code, driven by `?shot=`:
`1-start.jpg` (title), `2-play.jpg` (mid-run with HUD), `3-chase.jpg` (the
farmer closing in), `4-end.jpg` (caught end screen).

## License

MIT — see `LICENSE`.
