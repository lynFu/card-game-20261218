# Lantern Tide Duel

A lane card battler on a moonlit river-lantern festival table, built for make.fun
(`best-card-game-20261218-0000`) by lynFu.

You are the **Lantern Keeper**; across the table sits **The Ferryman**. Both of you hold
20 lanterns (life). Play creature cards into the three river channels and cast spells of
the four suits — **Ember, Tide, Leaf, Stone** — then end your turn: the channels clash,
creatures trade blows lane by lane, and anything unblocked crosses to snuff out lanterns.
Ember (energy) refills and grows each night, 1 → 5. The Ferryman then draws and plays his
own hand face-up before your next night. First to extinguish all 20 of the other's
lanterns wins the crossing.

## Cards

16 original cards, all art painted procedurally on canvas (no image files): 11 creatures
(Tide Koi, Leaf Sprite, Ember Fox, Lantern Moth, Stone Crab, Willow Stag, Moon Owl,
Riverstone Turtle, Cinder Crane, Tide Serpent, Festival Guardian) with readable cost /
attack / health badges, and 5 spells (Flare Bolt, Rising Wave, Mend Lanterns, Kindle
Spirit, Driftwood Draw). Each side draws from a shuffled 24-card deck.

## Controls

- **Mouse:** click a card in your hand, then click a highlighted channel. Hover lifts a
  card and shows its tooltip. Instant spells (Rising Wave, Driftwood Draw) cast on click.
- **Keyboard:** `1`–`5` select a card, `Q` / `W` / `E` choose a channel, `Space` end turn,
  `R` restart, `M` mute, `Enter` start.
- Sound is procedural WebAudio (no audio files); `?seed=N` seeds the shuffle.

## Running

Static files, no build step, no network requests: `node serve.ts` then open
http://localhost:8080 — or serve `game/` with any static HTTP server. Rendering is PixiJS
(vendored under `game/vendor/`, MIT). Screenshot states: `?shot=start|play|win|loss`.

`node main.ts` packages `game/` + `screenshots/` into `/output` with `dossier.json`
(set `MAKEFUN_OUTPUT_DIR` outside the grader). MIT licensed; see `LICENSE`.

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/lynFu/card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/lynFu/card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
