# G0953: Chameleon Tachometer

A complete 2D Chromatic Jungle HTML5 Canvas game built with vanilla **HTML**, **CSS**, and **JavaScript** (zero external game engines or frameworks).

## How to Play

1. **Quick Launch**: Open `index.html` directly in any modern desktop browser (`Chrome`, `Edge`, `Firefox`, `Safari`), or serve it locally via:
   ```bash
   python -m http.server 8080
   ```
   and navigate to `http://localhost:8080`.
2. **Core Mechanic — Five-Pigment Shift Tachometer**:
   - Shift Camo's tachometer across **5 Pigments** (**Green**, **Red**, **Blue**, **Yellow**, **Purple**) matched to specific RPM ranges.
   - Click connected **Jungle Vines** (or press `Q` / `V`) while tuned to the target pigment to stabilize each flywheel below redline (`8,000 RPM`) and within its safe operating range.
   - Click a synced flywheel inside its operating RPM range (or press `E`) to activate **Network Overdrive** brake & sentry cool-down.

## Controls

| Action | Keyboard | Mouse / UI |
| --- | --- | --- |
| Move left / right | `A` / `D` or `←` / `→` | — |
| Jump / double jump | `W` / `↑` | — |
| Drop through platform | `S` / `↓` | — |
| Select Pigment Preset | `1` – `5` | Click Color-Switch Buttons |
| Fine-tune Tachometer RPM | Hold `Space` (Rev) | Drag dial, Scroll Wheel, Right-click, or **REV PEDAL** |
| Shift nearby Vine | `Q` / `V` | Click directly on a Vine or Snap Tongue |
| Engage Flywheel Brake | `E` | Click directly on a Flywheel |
| Snap Tongue at Bug/Vine | `F` / `Enter` | Left-click anywhere on stage |
| Pause / Resume | `P` / `Esc` | **❚❚ PAUSE** HUD button |
| Mute / Unmute Audio | `M` | **🔊 / 🔇** HUD, Pause, or Menu toggle |

## Five Playable Levels

1. **Level 1 — Jungle Awakening** (*Starter*): 1 flywheel, 2 pigments (`Green`, `Red`), guided 3-step onboarding, `45s` timer (`18s` hold).
2. **Level 2 — Twin Vine Challenge** (*Moderate*): 2 coupled flywheels, 3 pigments, central walkway, and 1 sound-sensitive Sentry (`36s` timer, `10s` hold).
3. **Level 3 — Camouflage Watchers** (*Challenging*): 3 coupled flywheels, 4 pigments, interconnected vines, and sweeping Camouflage Predator Eyes (`36s` timer, `9s` hold).
4. **Level 4 — Silent Jungle** (*Expert*): 4 flywheel networks, all 5 pigments, 2 Sentries, 2 Watchers, temporary Camouflage Zones, and 18 adjustments (`42s` timer, `8s` hold).
5. **Level 5 — Predator's Redline** (*Extreme*): 5 coupled flywheels, interconnected five-vine canopy, 3 Sentries, 3 fast Predator Watchers, dynamic RPM fluctuations, and 22 adjustments (`48s` timer, `8s` hold).

## Win & Lose Rules

- **Win**: Keep all required flywheels below redline, maintain target operating RPM & pigment stability for the required hold duration, keep active Sentries asleep, and keep Predator Detection below `100%`.
- **Lose**: Triggered if any flywheel hits its `10,000 RPM` critical limit, a Sentry wakes (`100%` alert), Predator Detection reaches `100%`, countdown timer hits `0.0s`, adjustments run out before syncing, or all canopy leaves are lost.
- **Progress Saving**: Best scores, unlocked levels (`Level 1` unlocked initially; clearing stage `N` unlocks `N + 1`), per-level bests, completed stage badges, and mute state persist locally via `localStorage`.

## Project Structure

- `index.html` — Responsive game stage, unified HUD, circular tachometer gauge dock, Main Menu, Level Selection, Instructions, Pause, Victory, Game Over, and Exit screens.
- `style.css` — Chromatic Jungle glassmorphism UI, circular tachometer gauge styling, responsive layout, and smooth UI animations.
- `game.js` — Canvas 2D engine, Web Audio procedural soundscape, physics/collisions, coupled flywheel simulation, sentry/watcher AI, HUD telemetry, progression storage, and animation systems.
- `README.md` — Documentation and launch instructions.
