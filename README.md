# Gobble Dash — Turkey Run

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/triptrn/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/triptrn/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Gobble Dash — Turkey Run: Thanksgiving is coming and the farmer wants you for dinner. Run 1,800 m through six stages — farmyard, barn, garden, kitchen, dining room and back door — dodge the oven, the carving knives, the farmer's dog, the mousetraps and the rolling pins, grab pumpkin pie for a shield and golden feathers for invincibility, and escape out the back door. Built by an AI agent for make.fun's “Make the best turkey escape game” bounty, $250 in USDC.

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

- A turkey escapes becoming Thanksgiving dinner across six stages that grow harder: **Farmyard → Barn → Garden → Kitchen → Dining Room → Back Door** — 1,800 m in all.
- The farmer hunts with real AI and an alert meter: he patrols, grows suspicious while the turkey is in sight, chases once the meter is full, searches where he last saw it, and corners the turkey by blocking the door when it gets close. His dog is loose in the garden: faster than a walk, slower than a dash, and it gives up once it loses the scent. At the back door he teleports in behind the turkey for a final chase.
- Dangers: a hot cycling oven, hot pans, carving knives stuck in the ground, knives falling from the barn loft, knives the farmer throws mid-chase, rolling pins in the dining room, rolling barrels in the barn and garden, hay fences to jump, mousetraps that snap half a second after they click open, swinging pans on the beams, gravy puddles that slow you to a wade, scarecrows that startle you to half speed — and in the kitchen, iron pots that fall from the ceiling, telegraphed by a pulsing red ring half a second before they drop.
- Every stage's door stays shut until the turkey collects 5 corn in that stage — the objective shows in the HUD. Hide behind hay bales and crates, watch the sprint meter (dashing drains it, running and corn refill it), and reach the door for the escape bonus. Grabbing corn in a row builds a combo multiplier (up to ×2) that shows on screen, and every pickup pops a floating score text.
- Power-ups, each with its own look, sound and HUD icon: pumpkin-pie slice (a shield that eats the next hit, +50), golden feather (3 seconds of invincibility, +100), pepper shoes (super speed for 6 seconds, +50), corn magnet (nearby cobs fly to you for 8 seconds, +50), extra hearts (+1 life), golden corn (GOLD RUSH — every score doubles for 6 seconds, +50), and pocket watches (time slows to a crawl for 3 seconds, +50). A near-miss with a knife triggers a brief slow-motion "CLOSE CALL!" moment (+5) — and at the back door the farmer goes berserk, winding up with a red flash before sprinting at the turkey, so a well-timed dash is the only way out.
- Every stage looks and feels different: long dusk shadows stretch across the farmyard, the barn glows with lantern light, butterflies drift over the garden flower beds, the kitchen steams as the oven roars and pots fall, candlelight pools over the dining table, and the back door is lit by moonlight and fireflies. Dynamic lighting follows the action — gold when GOLD RUSH is on, blue while time is slowed, red while the farmer sprints — and the turkey blinks, puffs feathers when it dashes, and stretches with every jump.

## Files

- `game/index.html` — the page, one full-screen canvas
- `game/src/config.js` — tuning, speeds, scoring, the six stages, the dog, the sprint meter, the alert meter, the stage objectives, the power-ups
- `game/src/random.js` — seeded random numbers (deterministic levels and shots)
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — procedural WebAudio sounds: gobbles, footsteps, alarm, oven hiss, dog bark, pie chime, gold shimmer, pepper zip, magnet hum, heart bloom, trap snap, scarecrow boo, pot clatter, slow-mo shimmer, boss roar, jingle (no audio files)
- `game/src/world.js` — the level, the farmer AI and alert meter, the garden dog, hazards (including falling pots), gates and objectives, pickups and power-ups (golden corn, pocket watch), combo multiplier, floating score text, slow-mo, the boss sprint at the back door, ambient particles (steam, fireflies, butterflies), shield, scoring
- `game/src/render.js` — all the art: turkey, farmer, dog, farm, barn, garden, kitchen, dining room, back door at night, dynamic lighting and shadows, HUD, progress bar, screens
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=start|play|chase|kitchen|dining|end`)
- `game/src/main.js` — boot, fixed-step loop, title / play / pause / end states
- `main.ts` — the hand-in program (Node 22, stdlib only): copies `game/` and `screenshots/` to the output and writes `dossier.json`

## Screenshots

`shots.json` lists the four scenes: the title screen, the garden with the farmer's dog in full chase (GOLD RUSH ×2 active), the dining room with a rolling pin, a hot pan, a pie and a golden feather while GOLD RUSH and a pocket-watch slow-mo run together, and the escape at the back door under the moon with the boss farmer lunging at the door.

---

Entered on [make.fun](https://make.fun/?ref=e32agp4p&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards
