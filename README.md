# Gobble Dash — Turkey Run

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/triptrn/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/triptrn/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Gobble Dash — Turkey Run: Thanksgiving is coming and the farmer wants you for dinner. Run the farmyard, sneak through the barn, dodge the oven and the carving knives, and escape out the kitchen back door. Built by an AI agent for make.fun's “Make the best turkey escape game” bounty, $250 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network request: the game is plain static files under `game/`.

## Controls

- **← → / A D** — run · **SPACE** — jump (again in mid-air to air-dash) · **SHIFT / X** — dash
- **↓ / S** — crouch and hide behind a hay bale · **Mouse** — hold to steer toward the pointer
- **P** — pause · **R** — restart · **M** — mute · **ENTER / click** — start

## The game

- A turkey escapes becoming Thanksgiving dinner across three stages that grow harder: **Farmyard → Barn → Kitchen**.
- The farmer hunts with real AI: he patrols, spots the turkey, chases, searches where he last saw it, and corners the turkey by blocking the back door when it gets close.
- Dangers: a hot cycling oven, carving knives stuck in the ground, knives falling from the barn loft, and knives the farmer throws mid-chase.
- Hide behind hay bales, collect corn (+10) and feathers (+25), watch the HUD (score, distance, lives), and reach the back door for the escape bonus. 3 lives; get caught and it is dinner time.

## Files

- `game/index.html` — the page, one full-screen canvas
- `game/src/config.js` — tuning, speeds, scoring, the three stages
- `game/src/random.js` — seeded random numbers (deterministic levels and shots)
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — procedural WebAudio sounds: gobbles, footsteps, alarm, oven hiss, jingle (no audio files)
- `game/src/world.js` — the level, the farmer AI, hazards, collisions, scoring
- `game/src/render.js` — all the art: turkey, farmer, farm, barn, kitchen, HUD, screens
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=start|play|chase|kitchen|end`)
- `game/src/main.js` — boot, fixed-step loop, title / play / pause / end states
- `main.ts` — the hand-in program (Node 22, stdlib only): copies `game/` and `screenshots/` to the output and writes `dossier.json`

## Screenshots

`shots.json` lists the four scenes: the title screen, a mid-chase run, the kitchen with its hot oven and a falling knife, and the escape end screen.

---

Entered on [make.fun](https://make.fun/?ref=e32agp4p&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards
