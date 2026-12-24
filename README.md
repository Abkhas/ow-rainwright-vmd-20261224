# RAINWRIGHT — tow one living rain cloud on kite-lines across 6 terraced districts: rain here free, risk the 640 m tow, or buy a gust for 6 chimes before Sunstep loses 40 seed at the Sun-Bell; 18 landmarks, 36 seed plots, 24 contracts, meet the seed-keeper 16:40, foot, sail-cart and rope-lift

[![make.fun competition](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![make.fun rank](https://make.fun/badge/best-open-world-game-20261224-0000/Abkhas/ow-rainwright-vmd-20261224/rank.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![make.fun reward](https://make.fun/badge/best-open-world-game-20261224-0000/Abkhas/ow-rainwright-vmd-20261224/reward.svg)](https://make.fun/c/best-open-world-game-20261224-0000)

**RAINWRIGHT: THE CLOUD SHEPHERD** is a true third-person 3D open-world
game. You are the Rainwright in a yellow storm-coat, shepherding **one
living rain cloud** on two kite-lines across a bright terraced valley.
Terraces under the rain turn saturated green and crops grow; terraces left
dry crack pale-brown and at the **Sun-Bell (17:00)** their seed is lost.
Every terrace you save is a terrace you chose not to save.

## The valley, audited

- **6 terrace districts** — Bellspire Heights, Mill Terrace, Lowmill,
  Goatfall, Sunstep, The Dry Steps; each with its own crop, palette and
  building style.
- **18 landmarks** — Great Bell Spire, windmills, aqueduct arch, waterwheel,
  kite masts, shrines; each with a live distance label in-world.
- **36 seed plots** with real moisture state (green / thirsty / cracked)
  that changes as the cloud passes — or fails to pass.
- **24 rain contracts** — rain a plot before it cracks, deliver seed, escort
  a farmer, repair a sluice, race the drought-wright, shade a market; each
  pays chimes and expires at the bell.
- **9 named NPCs** who walk and work the terraces, including **Maren the
  Seed-Keeper**, who must be met at Lowmill at **16:40** before she locks
  the seed-store, and **Vey the Drought-Wright** in red, racing you to the
  driest terrace.
- **3 ways to travel** — on foot, the sail-cart on the valley road (board,
  ride, alight; fare 2 chimes, departs on the hour), and the rope-lift
  between terrace levels with the cloud in tow overhead.
- **8 cloud verbs** — tow, anchor, split, release, gust (6 chimes), shade,
  storm (10 chimes), drizzle; each priced or cooled down before use.
- A **moving-world schedule**: wind fronts on a timetable (wind turns
  16:20), cart departures, lift cycles, the 16:40 lock-up, the 17:00 bell.

## The decision

The cloud hangs over Mill Terrace; Sunstep, 640 m away, is cracking.
**RAIN HERE NOW · FREE** (saves Mill Terrace, 18 seed) |
**TOW TO SUNSTEP 640 m · −40 SEED** if dry at the bell |
**BUY A GUST · 6 CHIMES** (instant push, cloud holds together).
The loss is the largest type on screen: *04:30 TO THE SUN-BELL — SUNSTEP
LOSES 40 SEED*. Chimes are the one currency; cloud-water is a freshness
gauge. The valley map (M) matches the real terraces and prices two ways
to make the 16:40 meet with arrival times.

## How to play

Open `game/index.html` in a desktop browser (static files, no network).
**WASD** walk · drag look · **Shift** run · **E** board cart / talk ·
**1–8** cloud verbs · **M** valley map · **H** help · **R** restart after
the bell. Green as many of the 36 plots as you can before the Sun-Bell.

## Structure

One-job source files under `game/src/`: `data.js` (audited counts),
`world.js` (terraced valley), `actors.js` (Rainwright, cloud, NPCs, cart,
lift, seed-store interior), `hud.js` (map, labels), `game.js` (tow physics,
contracts, clock, verbs), `main.js` (boot, camera, screenshot states).
Three.js vendored under `game/vendor/`; no CDN.

MIT licensed. Built for the make.fun open-world bounty.
