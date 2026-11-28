# TURKEY RUN — Gobble or Get Gobbled — Dossier

## The game in one paragraph

Thanksgiving is coming. You are a turkey on a farm at dusk, and the farmer —
pitchfork in hand — is running you down from behind while the farm itself
tries to cook you: hay bales and fences to jump, a glowing oven to clear,
carving knives that drop from the sky, and mud that slows you just when you
cannot afford it. You run 1,500 metres to the forest. Corn buys distance
from the farmer, golden feathers mend a heart, and three hearts are all you
get. Reach the trees and you are free; get caught and you are dinner.

## What is in the game

- **Title screen** — the story, the controls, the best score, and a Start
  button (keyboard or mouse).
- **The run** — a side-scrolling escape at a rising speed. HUD: score,
  distance in metres with a progress bar to the forest, three hearts, a
  farmer-gap bar that shows how close he is, and the controls.
- **The farmer** — he gains on you every second, faster as the run goes on.
  Every hit costs a heart and 18 points of gap; corn wins 4 back; sprinting
  wins a little more. If the gap hits zero, he catches you.
- **Obstacles** — hay bales, fences, mud puddles (they slow you), low
  branches (slide under them), ovens with a live fire, and carving knives
  that telegraph a red shadow, then drop. Difficulty rises with distance:
  faster scrolling, tighter spacing, ovens from 15% of the way, knives
  from 30%.
- **Pickups** — corn (+50, +gap, combo bonus) and golden feathers (+250,
  restores a heart).
- **End screens** — ESCAPED! with confetti when you reach the forest, and
  CAUGHT! when the farmer gets you or your hearts run out. Both show the
  final score and distance, and offer Run Again (R) or Back to Title.
- **Controls** — keyboard (Space/Up/W jump, Down/S slide, Right/D sprint,
  Left/A slow down, P pause, R restart, M mute) and mouse (click the field
  to jump, click the buttons). Synthesised WebAudio sounds: gobbles,
  clucks, thuds, fanfare. No audio or image files, no network requests.

## How to play

```sh
node serve.ts
# open http://localhost:8080 in a desktop browser
```

or open `game/index.html` directly. Click Start the Run (or press Enter),
then jump, slide and sprint your way to the forest.

## Screenshots

1. `1-title.jpg` — the title screen over the farm at dusk.
2. `2-play.jpg` — mid-run: the turkey clearing a fence, corn ahead, the
   farmer closing in behind.
3. `3-chase.jpg` — late in the run with one heart left and the farmer
   almost on the turkey's tail.
4. `4-escape.jpg` — the ESCAPED! end screen, confetti over the forest.

Each screenshot is a real render of the game's own code: `game/src/shots.js`
plays the real rules forward from a fixed seed with an autopilot, and the
screenshot run waits for `window.__shotReady` before capturing the frame.

## Structure

- `main.ts` — the entry program (Node 22, standard library only). It copies
  `game/` and `screenshots/` to the output and writes `dossier.json` with
  the vendored make.fun library.
- `vendor/makefun-game.ts` — make.fun's browser game library, copied
  unchanged from the kit.
- `game/index.html` — the page; loads `game/src/main.js`.
- `game/src/` — the game, in modules: `config.js` (tuning), `random.js`
  (seeded RNG), `world.js` (state, physics, spawning, collisions, win/lose),
  `draw.js` (all art, HUD and screens), `input.js` (keyboard + mouse),
  `audio.js` (synthesised sounds), `particles.js` (feathers, leaves,
  confetti), `shots.js` (deterministic screenshot scenes), `main.js`
  (frame loop, buttons, debug handle).
- `serve.ts` — a tiny static server for local play-testing.
- `shots.json` — the four screenshot scenes and their seeds.

## Originality

The idea, art, sounds, names and code are original to this entry. The
turkey, farmer, oven, knives and farm are drawn with canvas paths written
for this game; the sounds are synthesised; no assets were copied from
anywhere, and the game copies no commercial game.
