# Skyguard
Spec driven development experiment #3

A neon-vector **Defender**-style 2D arcade shooter, built as a one-session spec-driven
prototype with Vue 3 + Vite + Three.js.

Fly a cyan ship across a horizontally-wrapping world, shoot red Lander diamonds out of
the night sky, and keep your green-glow civilians from getting abducted. Single life.
Lose your ship or lose all the civs, it's game over. Hit `R` to relaunch.

![aesthetic](https://img.shields.io/badge/vibe-1983%20arcade%20cabinet-ff2bd6)
![stack](https://img.shields.io/badge/stack-vue3%20%7C%20three.js%20%7C%20vite-62f0ff)

---

## Quick Start

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Controls

| Key             | Action                |
| --------------- | --------------------- |
| `WASD` / Arrows | Move                  |
| `Space`         | Fire                  |
| `Shift`         | Boost                 |
| `R`             | Restart after death   |
| `Enter`/`Space` | Launch from title     |

## Gameplay

- **Ship** — your neon triangle. Snappy arcade movement with a tiny bit of inertia,
  horizontal wrap, soft vertical clamp between the ground and the upper boundary.
- **Landers** — red diamond-on-legs enemies that drift in from the sides. They pick the
  nearest civilian, descend, grab them, and try to ascend off the top of the screen. Shoot
  a Lander mid-grab and the civ falls safely back to the ground.
- **Civilians** — green stick-figures on the terrain. If a Lander reaches the top of the
  sky with one in tow, that civ is lost. Lose all of them and it's game over.
- **Score** — +100 per kill. Wave ticks up every 1000 points; spawn rate scales with wave.
- **Fail state** — ship destroyed on collision, OR all civilians lost.

## Visual Direction

Strict neon-on-black arcade aesthetic — think alternate-1983 vector cabinet with a touch
of demoscene bloom. Rendering is orthographic Three.js with an `UnrealBloomPass` tuned so
only the genuine neon elements glow; the background stays dead black.

Palette (see `src/game/constants.js`):

- Player ship — cyan `#62f0ff`
- Bullets — electric yellow `#fff35c`
- Landers — hot red `#ff4d6d`
- Civilians — mint green `#9dff7a`
- Terrain — magenta `#ff2bd6`
- Stars — cool blue-white `#8898cc`

---

## Architecture

Single-session prototype. Kept modular so each piece could later be lifted into a shared
library, but not pre-extracted.

```
src/
  main.js                  Vue app bootstrap
  App.vue                  Canvas + UI overlays + reactive GameState bridge
  game/
    engine.js              SceneRunner: scene, composer, main loop, systems
    state.js               createGameState() — Vue reactive store shared w/ HUD
    constants.js           Tunables: dimensions, speeds, palette, spawn rates
    world.js               Horizontal wrap math (wrapX, deltaX)
    input.js               InputController: keys, axes, edge-triggered overlay press
    pool.js                EntityPool: free/active list, zero per-frame allocation
    meshes.js              Factory functions for every mesh (ship, lander, civ, etc.)
  ui/
    HUD.vue                Score / wave / civs / FPS, reads reactive state
    TitleCard.vue          Launch screen
    GameOverCard.vue       Death / civ-loss screen with reason + score
```

### Key patterns

- **Shared reactive state** — `src/game/state.js` exposes a single `reactive({...})`
  object. The engine mutates it each frame, the Vue HUD renders from it. No store, no
  Pinia, no router.
- **Entity pooling** — bullets, enemies, and explosions all reuse meshes via a tiny
  `EntityPool` (free/active lists). Zero allocation during gameplay.
- **Edge-triggered overlay input** — `consumeOverlayPress()` vs held-state
  `isFireHeld()` keeps the overlay input (`Enter`/`Space` to launch / relaunch) cleanly
  separated from the in-play input (`Space` to fire).
- **Horizontal wrap rendering** — the camera follows the player on X. Every on-screen
  entity's mesh gets placed at whichever of its `{x, x+W, x-W}` copies is closest to the
  camera, so the world reads continuously across the seam. Ground and starfield are
  duplicated with a second Mesh pinned to the adjacent world copy.

---

## Design Origin

Spec lives at [`SPEC.md`](./SPEC.md). This is a spec-driven one-session prototype —
the spec was locked before code, and scope was deliberately pinned to the MVP bullets
(player, one enemy, civilians, collision, score, death, restart, HUD). Nice-to-haves
from the spec (minimap, rescue beam, multiple enemy types, screen shake, audio) are
intentionally deferred.

## Context

Skyguard is the third in a same-day trio of spec-driven Three.js demos, each pressure-testing
the same Vue + Three.js + shared-reactive-state scaffold on a different axis:

1. **Void Harrier** — 3D lane-discrete tunnel shooter
2. **Pulse Lab** — 3D audio-reactive synthwave tunnel
3. **Skyguard** — 2D orthographic arcade shooter (this repo)

The shared patterns across all three — `EntityPool`, engine-owned loop, shared Vue
reactive state driving declarative UI — are the pressure-tested candidates for promotion
into `RadiantForge`'s future 3D/2D primitive layer.

---

## License

MIT — see [LICENSE](./LICENSE).
