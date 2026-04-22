# Skyguard: Defender-Style 2D Shooter Spec

## Overview

Create a fast, playable 2D arcade prototype inspired by **Defender**.

This is a **one-session prototype**, not a production game. The goal is to capture the core feel:

- horizontal movement across a looping world
- free-flight arcade controls
- shooting enemies
- protecting humanoids or civilians on the ground
- simple score / death / restart loop
- immediate fun

The prototype should feel like a lost neon/vector arcade game with clean, readable visuals and responsive controls.

---

## Core Pillars

1. **Fast arcade feel**
   - Controls should feel responsive and fun immediately
   - Movement matters more than realism

2. **Defender-like world flow**
   - Side-scrolling horizontal space
   - Player can move freely in 2D space
   - World wraps horizontally

3. **Simple rescue/protect tension**
   - Ground civilians/humanoids exist
   - Enemies threaten them
   - Player is encouraged to intercept threats

4. **Prototype-first scope**
   - Keep architecture clean enough to refactor later
   - Do not overengineer
   - Prioritize playable loop over polish

---

## Prototype Scope

### Player
- Ship can move:
  - left
  - right
  - up
  - down
- Movement should feel agile and arcade-like
- Ship can shoot projectiles forward
- Ship has a visible facing direction
- Optional light inertia, but controls should remain tight

### World
- 2D side-view playfield
- World wraps horizontally
- Ground/terrain line exists at bottom of screen
- Simple skyline / stars / grid / neon background is welcome but minimal

### Enemies
- One enemy type for first pass
- Enemies spawn periodically
- Enemies move toward the player or toward civilians
- Enemies can be destroyed by player shots
- Enemy behavior should be simple and readable

### Civilians / Humanoids
- Civilians stand on the ground
- Enemies can descend and abduct or kill them
- Player is trying to protect them
- For prototype, minimal civilian behavior is fine

### Combat
- Player fires simple projectiles
- Enemy collision destroys enemy
- Player collision with enemy or enemy projectile causes death
- Basic explosion or flash effect is enough

### Game Loop
- Start game
- Survive and score points
- Protect civilians
- Die on collision or lose condition
- Restart quickly

### HUD
- Score
- Lives or single-life status
- Remaining civilians
- Optional wave counter

---

## Minimum Viable Prototype

The first playable version must include:

- a scrolling/wrapping 2D world
- a controllable player ship
- shooting
- at least one enemy type
- at least one civilian on the ground
- collision detection
- score tracking
- death and restart
- readable HUD

If all of the above works, the prototype is a success.

---

## Nice-to-Have Features

Only add these if the core loop is already working:

- radar/minimap
- tractor-beam-style rescue
- enemy abduct behavior
- multiple enemy types
- wave progression
- particles/explosions
- parallax background
- screen shake
- synthy UI styling
- temporary invulnerability after respawn

Do not let these delay the first playable version.

---

## Visual Direction

The style should be:

- black or very dark background
- neon/vector/arcade-inspired
- strong silhouette readability
- minimal but stylish
- retro-futurist, not realistic

Suggested visual cues:

- glowing ship outlines
- geometric enemies
- simple terrain silhouette
- bright projectiles
- minimal HUD with crisp arcade feel

This should feel like a prototype from an alternate 1983 arcade cabinet, with optional PS1/demo-scene flavor.

---

## Controls

Suggested keyboard controls:

- `A / D` or `Left / Right`: horizontal movement
- `W / S` or `Up / Down`: vertical movement
- `Space`: fire
- `Shift`: optional boost
- `R`: restart after death

Controls should be easy to tweak.

---

## Technical Direction

- Keep code modular and easy to iterate on
- Favor simple systems over engine-level abstractions
- Separate concerns where practical:
  - player
  - enemies
  - civilians
  - projectiles
  - world
  - collisions
  - HUD
  - game state
- Use placeholder geometry/shapes only
- No asset pipeline needed
- No sound system required for first pass

This is a prototype scaffold, not a final architecture.

---

## Suggested System Breakdown

### Game State
Tracks:
- running / game over
- score
- civilians remaining
- player alive/dead
- wave timer or spawn timer

### Player System
Handles:
- input
- movement
- facing
- shooting
- bounds / wrap behavior

### Enemy System
Handles:
- spawning
- movement
- civilian targeting or simple aggression
- death

### Civilian System
Handles:
- placement on ground
- alive / dead / abducted state

### Projectile System
Handles:
- player bullets
- movement
- cleanup
- hit detection

### Collision System
Handles:
- bullet vs enemy
- player vs enemy
- player vs hostile projectile if added
- enemy vs civilian interactions

### Render Layer
Handles:
- player ship
- enemies
- civilians
- terrain
- projectiles
- background
- HUD

---

## World Rules

- The world wraps horizontally
- Flying off the left side brings the player to the right side
- Same for enemies and projectiles where appropriate
- Terrain remains continuous and readable
- Camera may either:
  - follow the player loosely
  - stay screen-based while entities wrap visually
- Simpler implementation is preferred for first pass

---

## Failure Conditions

For prototype, any of these is acceptable:

### Option A
- Player has 1 life
- Collision = immediate game over

### Option B
- Player has multiple lives
- Game over after all lives are lost

### Optional additional fail state
- All civilians are lost

Use the simplest version first.

---

## Scoring

Simple prototype scoring is enough:

- destroy enemy: +100
- save civilian / prevent abduction: optional bonus
- survive longer: optional bonus

Keep scoring visible and satisfying.

---

## Build Priorities

### Phase 1
Get the shell running:
- basic scene
- player ship
- movement
- fire bullets

### Phase 2
Add enemies:
- spawn
- move
- shoot or collide
- die from bullets

### Phase 3
Add civilians and protection mechanic:
- place civilians on ground
- let enemies threaten them
- track remaining civilians

### Phase 4
Add game loop polish:
- score
- HUD
- game over
- restart
- simple visual feedback

---

## Success Criteria

This prototype is successful if:

- it is immediately playable
- moving and shooting feels good
- the Defender inspiration is obvious
- civilians create a protection objective
- the loop is fun enough to justify future expansion

---

## Future Expansion Ideas

These are explicitly out of scope for the first pass, but worth keeping in mind:

- rescue beam
- smarter enemy waves
- minimap/radar
- boss enemies
- dynamic terrain
- audio-reactive background
- multiple weapon types
- combo scoring
- integration into RadiantForge as a 2D arcade module

---

## Final Note

This prototype should be built with **speed, clarity, and momentum** in mind.

Do not chase perfection.
Do not overdesign.
Do not get stuck on polish.

Make it playable fast.
Then make it cool.