# Crease 24 — 3D Web Cricket

A fast, zero-build 3D cricket game combining **Real Cricket 24** style controls (shot direction, timing meter, bowling line/length/variations, fielding presets) with **Dream Cricket 24** style lighting, broadcast HUD, and snappy 2-over quick matches.

## Play Locally (Chrome on Windows)
Double-clicking `index.html` won't load ES modules — serve the folder locally:
```powershell
cd C:\Users\hs706\Downloads\Cricket24
npx serve .
```
Then open the printed `http://localhost:...` link in Chrome.

## Host on GitHub Pages (Play on Android Phone too!)
1. Create a new GitHub repo (e.g. `Crease24`).
2. Upload all files & the `src` folder.
3. Repo **Settings → Pages → Deploy from branch (`main`, `/root`)**.
4. Open the live URL on Chrome on Android → menu → **Add to Home Screen** (installs as a full-screen PWA!).

## Controls
- **Batting**: Pick direction with **8-way wheel** (`WASD` / `Q E Z C` / `Arrows`). Hit when the cursor enters the **green zone**:
  - `S` = Defend
  - `Space` / `G` = Drive
  - `Shift` / `L` = Loft (6)
  - `P` = Power (Helicopter / Special)
- **Bowling**: Drag/tap the **glowing pitch marker** (or Arrow/WASD keys) to set line & length, pick variation & field preset, then tap **BOWL** → tap **RELEASE** in the green zone!
- **Replay**: Tap **Watch 3D Replay** (or press `R`) after a delivery for slow-mo orbiting replay.
- **Camera**: Tap **Cam** to cycle Batsman / Pro / TV Broadcast views.

## Features in Version 1
- 6 international teams (`IND`, `AUS`, `ENG`, `SA`, `NZ`, `PAK`) with full 11-player squads, ratings & jersey colors
- Night Floodlights, Golden Dusk & Sunny Day stadium lighting
- Articulated 3D players, shattering stumps, ball shadow, glowing ribbon trails, fireworks & live Jumbotron scoreboard
- Procedural Web Audio (bat crack, bounce, stumps shatter, crowd roar)
- Toss, 2-innings Quick Match (2 / 3 / 5 overs), bowler rotation, innings summary & saved career stats (`localStorage`)
