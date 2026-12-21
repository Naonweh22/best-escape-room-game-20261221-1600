[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Naonweh22/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Naonweh22/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

# The Cartographer's Vault

Entry for [Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600) on [make.fun](https://make.fun).

One room, one frame, three locks. A cartographer's vault at night: the
stopped clock answers the keypad, the constellation painting answers the
symbol dial, and the desk drawer's brass crank turns the orrery until the
planets align and pay out a golden key for the third lock.

## Play

Serve the game folder with any static server, or from this repository:

```sh
node serve.ts
# open http://localhost:8080
```

Click objects in the room (or Tab + Enter), collect inventory at the
bottom, press H for a hint only when the room has stalled, and escape
through the vault door. No network, no build step, no dependencies —
art and sound are generated in code.

## Layout

- `game/` — the static game (`index.html`, `style.css`, `src/` modules:
  `state.js`, `room-art.js`, `panels.js`, `audio.js`, `main.js`)
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output and writes `dossier.json` with the vendored make.fun library
- `screenshots/` — real renders of the game (cover, keypad, dial, escape)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
