# Option A: 100% FREE Unity 3D Blueprint (Real Cricket 24 / Dream Cricket 24 Engine)

Yes — **Unity 3D is 100% FREE** (Unity Personal license is free for solo creators & teams earning under $200k/year).
This is the exact engine used to build real mobile cricket games with **real human skin, cloth physics, motion-capture animations, and real 3D stadiums**.

## Step 1: Free Tools to Install (Windows PC)
1. **Unity Hub** (free): https://unity.com/download
2. Inside Unity Hub → **Installs** → install **Unity 6 LTS** (or 2022.3 LTS) with:
   - ✅ **Android Build Support** (+ OpenJDK + Android SDK/NDK — tick all 3!)
3. **Blender** (free, for editing/converting 3D models & stadiums): https://www.blender.org/download/
4. **Mixamo** (free real human characters + mocap animations): https://www.mixamo.com

## Step 2: Free Real Assets (Zero Copyright Risk)
- **Human Cricketers:** Download a realistic rigged athlete from **Mixamo** + download mocap animations:
  - `Idle` (batting ready stance / subtle breathing)
  - `Fast Run` (bowler run-up & running between wickets)
  - `Baseball Strike / Batting Swing` (drive, pull, loft)
  - `Baseball Pitching / Bowling` (fast bowling release)
  - `Dive Catch / Slide` (fielding dives & crease dives!)
- **Stadium & Pitch:** Search **Sketchfab** (filter: *Downloadable + CC0*) or **Unity Asset Store** (filter: *Free*) for `"stadium"`, `"cricket pitch"`, `"grass turf PBR"`, `"night skybox HDRI"`.
- **Real Audio:** Record clean real commentary in your/friend's voice with **Audacity (free)** → export `.wav`/`.mp3`. Add free crowd/bat-hit SFX from **freesound.org** (CC0).

## Step 3: Project Structure (Reuse Crease 24's Exact Rules!)
Create a **3D (URP)** project in Unity named `Crease24Unity`:
```
Assets/
  _Scripts/
    MatchManager.cs      // Overs (2/5/10/20/50/Test), Toss, Chase, Career, Cups
    BallPhysics.cs       // Rigidbody + Magnus swing + bounce/spin + pitch cracks
    BatterController.cs  // Animator blend tree (Timing, Aim, Stances, R-key manual run)
    BowlerController.cs  // Pitch marker raycast, release meter, variations
    DrsSystem.cs         // Cinemachine Hawk-Eye trajectory + LineRenderer + UltraEdge
    CameraDirector.cs    // Batsman / Pro / Broadcast / Stump / Replay cams
    AdManager.cs         // Free Google Mobile Ads SDK (Skip Bowling rewarded ad)
  Models/                // Imported Mixamo .fbx humans + stadium .glb
  Audio/                 // Real human MP3/WAV commentary + SFX
```

## Step 4: Build Installable Android APK (Free!)
1. **File → Build Settings → Android → Switch Platform**.
2. **Player Settings:** Set Landscape orientation, Package Name `com.crease24.cricket`, Minimum API Level 24.
3. Click **Build** → generates your signed **`.apk`** directly!

## Why keep BOTH?
- **Crease 24 Web/APK (this repo):** Tiny **~6 MB**, works everywhere (Chrome + Android offline), instant GitHub Actions APK builds, and now supports **`.glb` real human models** right inside `assets/models/`!
- **Unity 3D:** Best when you're ready for a **150–400 MB** realistic RC24/DC24-grade Android game with full mocap & URP lighting (needs ~10 GB free disk space + decent laptop).
