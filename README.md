# Ember Ascent

[![Make the best roguelike deckbuilder game](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/competitions/best-roguelike-deckbuilder-game-20261212-1600)
[![Rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yishidezhangjie666-sys/ember-ascent/rank.svg)](https://make.fun/competitions/best-roguelike-deckbuilder-game-20261212-1600)
[![Reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yishidezhangjie666-sys/ember-ascent/reward.svg)](https://make.fun/competitions/best-roguelike-deckbuilder-game-20261212-1600)

Climb ten branching floors and defeat the Crown of Ash. Read the next attack, spend three energy and draft a deck that can survive the boss's second phase. Stack Burn for Ash Bloom, turn a wall of Block into Rampart Rush damage, or multiply Strength across Razor Rain.

## Play locally

Run `node serve.ts` with Node 24 and open [the game](http://127.0.0.1:8080/) in desktop Chrome. No packages, downloads or build step are required. Add `?seed=42` to replay a starting seed. Runs and best floor live in memory for the tab.

- Click a glowing room on the map. Battle for cards and gold, risk an elite for a relic and rare draft, or stop to rest, upgrade or trade.
- Click a card or press **1–9**. Click a target or press **Q**, **W** or **R** from left to right. Target previews include Block and status effects.
- Press **Esc** to cancel or close a panel. Press **E** or click **End Turn** to discard the remaining hand and resolve enemy intents.
- Click the deck, draw or discard counts to inspect cards. Hover over relics for effects. Open **?** for the rules.

## Verify and package

Run `node tests/smoke.mjs` and `node tests/runs.mjs`. The second test plays 300 seeded runs with a simple automated strategy.

For the local handoff, capture the four queries in `shots.json` at 1280 × 800 into `screenshots/` using the listed filenames. Keep each JPEG under 256 KiB. With the images in place, run `MAKEFUN_OUTPUT_DIR=out node main.ts` to copy the game and screenshots and write the dossier. Use a fresh output directory for each build.
