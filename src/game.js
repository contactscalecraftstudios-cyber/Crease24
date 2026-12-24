import * as THREE from 'three';
import {
  TEAMS,
  LIGHTING,
  SHOT_DIRS,
  SHOT_TYPES,
  DELIVERIES,
  FIELD_PRESETS,
  COMMENTARY,
  pick
} from './data.js';
import { audio } from './audio.js';
import {
  CricketScene,
  BOUNDARY_R,
  STRIKER_STUMP_Z,
  BOWLER_STUMP_Z
} from './scene.js';

const GRAVITY = 14.5;
const STRIKE_Z = STRIKER_STUMP_Z - 1.25; // ~8.81
const RELEASE_Z = BOWLER_STUMP_Z + 0.9; // ~-9.16
const RELEASE_Y = 2.08;
const RELEASE_X = 0.56;
const BALL_R = 0.072;
const STORE_KEY = 'crease24_save_v1';

function loadSave() {
  try {
    return Object.assign(
      { wins: 0, matches: 0, sixes: 0, fours: 0, highScore: 0, camera: 'batsman', lighting: 'night', sound: true },
      JSON.parse(localStorage.getItem(STORE_KEY) || '{}')
    );
  } catch {
    return { wins: 0, matches: 0, sixes: 0, fours: 0, highScore: 0, camera: 'batsman', lighting: 'night', sound: true };
  }
}

function saveData(d) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(d));
  } catch {}
}

export class CricketGame {
  constructor(canvas, onHud) {
    this.scene3d = new CricketScene(canvas);
    this.onHud = onHud;
    this.save = loadSave();
    audio.setEnabled(this.save.sound);

    this.scene3d.cameraMode = this.save.camera;
    this.scene3d.setLighting(this.save.lighting);

    // Match config
    this.config = {
      userTeamIdx: 0,
      oppTeamIdx: 1,
      overs: 2,
      difficulty: 'pro', // easy | pro | legend
      lighting: this.save.lighting,
      camera: this.save.camera
    };

    // Match state
    this.phase = 'menu'; // menu | toss | ready | meter | runup | ball | hit | outcome | innings_break | result | replay
    this.innings = 1;
    this.target = null;
    this.userBatting = true;
    this.paused = false;

    // Selections
    this.shotDirId = 'straight';
    this.pendingShotType = null;
    this.deliveryIdx = 0;
    this.fieldPreset = 'balanced';
    this.marker = { x: 0.12, z: 5.2 };

    // Live ball physics
    this.ballPos = new THREE.Vector3(RELEASE_X, RELEASE_Y, RELEASE_Z);
    this.ballVel = new THREE.Vector3();
    this.bounced = false;
    this.hitActive = false;
    this.hitBounced = false;
    this.hitStartPos = new THREE.Vector3();
    this.activeDelivery = null;
    this.arrivalMs = 0;
    this.releaseMs = 0;
    this.timingRatio = 0;
    this.timingGrade = null;
    this.swingAnim = 'idle';
    this.swingProgress = 0;
    this.runupP = 0;
    this.outcomeTimer = 0;
    this.lastEvent = null; // { badge, sub, color, dist }
    this.commentary = 'Welcome to Crease 24! Choose your match & step onto the pitch.';
    this.currentBallTrailColor = '#ffffff';

    // Bowling meter
    this.meterVal = 0;
    this.meterDir = 1;
    this.meterRunning = false;
    this.bowlAccuracy = 0.85;

    // Replay buffer
    this.replayFrames = [];
    this.replayIdx = 0;
    this.phaseBeforeReplay = 'ready';

    // Match stats
    this.resetInningsData();
    this.innsSummary = [];

    // AI timers
    this.aiNextBallTimer = 0;
    this.aiShotFired = false;

    // Input drag tracking for pitch marker
    this.draggingPitch = false;

    // Loop
    this.lastFrame = performance.now();
    this.hudTick = 0;
    this._bindCanvas(canvas);
    this.applySceneTeams();
    this.emitHud();
    requestAnimationFrame((t) => this.loop(t));
  }

  _bindCanvas(canvas) {
    const moveMarker = (clientX, clientY) => {
      if (this.userBatting || !['ready', 'meter'].includes(this.phase)) return;
      const pt = this.scene3d.raycastPitch(clientX, clientY);
      if (pt) {
        this.marker.x = pt.x;
        this.marker.z = pt.z;
        this.scene3d.setPitchMarker(pt.x, pt.z, true);
      }
    };
    canvas.addEventListener('pointerdown', (e) => {
      audio.unlock();
      if (!this.userBatting && (this.phase === 'ready' || this.phase === 'meter')) {
        this.draggingPitch = true;
        moveMarker(e.clientX, e.clientY);
      }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (this.draggingPitch) moveMarker(e.clientX, e.clientY);
    });
    window.addEventListener('pointerup', () => {
      this.draggingPitch = false;
    });
  }

  get userTeam() { return TEAMS[this.config.userTeamIdx]; }
  get oppTeam() { return TEAMS[this.config.oppTeamIdx]; }
  get batTeam() {
    if (this.innings === 1) return this.userBatting ? this.userTeam : this.oppTeam;
    return this.userBatting ? this.userTeam : this.oppTeam;
  }
  get bowlTeam() {
    return this.batTeam === this.userTeam ? this.oppTeam : this.userTeam;
  }

  getBowlerList(team) {
    return team.players
      .map((p, idx) => ({ ...p, idx }))
      .filter((p) => p.type)
      .sort((a, b) => b.bowl - a.bowl);
  }

  resetInningsData() {
    this.runs = 0;
    this.wickets = 0;
    this.balls = 0; // legal deliveries
    this.thisOver = [];
    this.strikerIdx = 0;
    this.nonStrikerIdx = 1;
    this.nextBatIdx = 2;
    this.lastBowlerIdx = -1;

    this.batStats = {};
    this.bowlStats = {};
    const bowlers = this.getBowlerList(this.bowlTeam);
    this.currentBowlerIdx = bowlers.length ? bowlers[0].idx : 8;
    this.ensureStats();
  }

  ensureStats() {
    const bt = this.batTeam;
    [this.strikerIdx, this.nonStrikerIdx].forEach((i) => {
      if (bt.players[i] && !this.batStats[i]) {
        this.batStats[i] = { name: bt.players[i].name, r: 0, b: 0, f4: 0, f6: 0, out: false };
      }
    });
    const bw = this.bowlTeam;
    if (bw.players[this.currentBowlerIdx] && !this.bowlStats[this.currentBowlerIdx]) {
      this.bowlStats[this.currentBowlerIdx] = { name: bw.players[this.currentBowlerIdx].name, oBalls: 0, r: 0, w: 0 };
    }
  }

  applySceneTeams() {
    this.scene3d.applyTeamColors(this.batTeam, this.bowlTeam);
    this.scene3d.setFieldPositions(FIELD_PRESETS[this.fieldPreset].positions);
    this.scene3d.updateJumbotron(
      `${this.batTeam.short} VS ${this.bowlTeam.short}`,
      `${this.runs}/${this.wickets}`,
      `${Math.floor(this.balls / 6)}.${this.balls % 6} OVS  •  ${this.target ? 'TGT ' + this.target : this.config.overs + ' OV MATCH'}`
    );
  }

  setConfig(partial) {
    Object.assign(this.config, partial);
    if (this.config.userTeamIdx === this.config.oppTeamIdx) {
      this.config.oppTeamIdx = (this.config.userTeamIdx + 1) % TEAMS.length;
    }
    if (partial.lighting) {
      this.scene3d.setLighting(partial.lighting);
      this.save.lighting = partial.lighting;
    }
    if (partial.camera) {
      this.scene3d.cameraMode = partial.camera;
      this.save.camera = partial.camera;
    }
    saveData(this.save);
    this.applySceneTeams();
    this.emitHud();
  }

  toggleSound() {
    this.save.sound = !this.save.sound;
    audio.setEnabled(this.save.sound);
    if (this.save.sound) audio.unlock();
    saveData(this.save);
    this.emitHud();
  }

  cycleCamera() {
    const order = ['batsman', 'pro', 'broadcast'];
    const next = order[(order.indexOf(this.config.camera) + 1) % order.length];
    this.setConfig({ camera: next });
    audio.click();
  }

  setPaused(p) {
    this.paused = p;
    this.emitHud();
  }

  goMenu() {
    this.phase = 'menu';
    this.paused = false;
    this.lastEvent = null;
    this.scene3d.resetStumps();
    this.scene3d.clearTrail();
    this.emitHud();
  }

  openToss() {
    audio.unlock();
    audio.click();
    this.phase = 'toss';
    this.tossResult = null;
    this.commentary = 'Call Heads or Tails for the toss!';
    this.emitHud();
  }

  flipToss(call) {
    audio.unlock();
    audio.click();
    const landed = Math.random() < 0.5 ? 'heads' : 'tails';
    const won = call === landed;
    this.tossResult = { call, landed, won };
    if (!won) {
      // Opponent picks bat or bowl
      const oppBats = Math.random() < 0.5;
      this.userBatting = !oppBats;
      this.commentary = `${this.oppTeam.name} won the toss and chose to ${oppBats ? 'BAT' : 'BOWL'} first.`;
    } else {
      this.commentary = `You won the toss! Choose to Bat or Bowl first.`;
    }
    this.emitHud();
  }

  startMatch(userBatsFirst) {
    audio.unlock();
    audio.click();
    this.innings = 1;
    this.target = null;
    this.innsSummary = [];
    this.userBatting = userBatsFirst;
    this.fieldPreset = 'powerplay';
    this.resetInningsData();
    this.applySceneTeams();
    this.prepareNextBall(true);
    this.commentary = `Match ON! ${this.batTeam.name} batting first — ${this.config.overs} overs.`;
    this.emitHud();
  }

  startSecondInnings() {
    audio.unlock();
    audio.click();
    this.innings = 2;
    this.userBatting = !this.userBatting;
    this.fieldPreset = 'powerplay';
    this.resetInningsData();
    this.applySceneTeams();
    this.prepareNextBall(true);
    this.commentary = `Chase is ON! ${this.batTeam.name} need ${this.target} runs in ${this.config.overs * 6} balls.`;
    this.emitHud();
  }

  prepareNextBall(keepEvent = false) {
    this.phase = 'ready';
    if (!keepEvent) this.lastEvent = null;
    this.pendingShotType = null;
    this.timingGrade = null;
    this.timingRatio = 0;
    this.swingAnim = 'idle';
    this.swingProgress = 0;
    this.runupP = 0;
    this.bounced = false;
    this.hitActive = false;
    this.hitBounced = false;
    this.aiShotFired = false;
    this.meterRunning = false;
    this.meterVal = 0;

    this.scene3d.resetStumps();
    this.scene3d.clearTrail();
    this.scene3d.striker.root.position.set(-0.62, 0, STRIKER_STUMP_Z - 0.85);
    this.scene3d.striker.root.rotation.y = Math.PI * 0.62;
    this.scene3d.nonStriker.root.position.set(-0.95, 0, BOWLER_STUMP_Z + 1.0);
    this.scene3d.bowler.root.position.set(0.85, 0, BOWLER_STUMP_Z - 7.4);
    this.scene3d.setFieldPositions(FIELD_PRESETS[this.fieldPreset].positions);
    this.scene3d.poseStriker('idle', 0);
    this.scene3d.poseBowler(0, false);

    this.ballPos.set(RELEASE_X, RELEASE_Y, RELEASE_Z);
    this.scene3d.setBallPos(this.ballPos);

    if (!this.userBatting) {
      // Bowling mode: user places marker
      const curB = this.bowlTeam.players[this.currentBowlerIdx];
      const dList = DELIVERIES[curB?.type || 'fast'] || DELIVERIES.fast;
      this.deliveryIdx = Math.min(this.deliveryIdx, dList.length - 1);
      this.scene3d.setPitchMarker(this.marker.x, this.marker.z, true);
    } else {
      // Batting mode: AI bowler picks delivery & auto bowls after short pause
      this.aiChooseDelivery();
      this.scene3d.setPitchMarker(this.marker.x, this.marker.z, true);
      this.aiNextBallTimer = 1.05;
    }

    this.ensureStats();
    this.applySceneTeams();
    this.emitHud();
  }

  aiChooseDelivery() {
    const bowler = this.bowlTeam.players[this.currentBowlerIdx] || { type: 'fast', bowl: 85 };
    const list = DELIVERIES[bowler.type || 'fast'] || DELIVERIES.fast;
    const d = list[Math.floor(Math.random() * list.length)];
    this.activeDelivery = d;
    const spreadX = this.config.difficulty === 'easy' ? 0.52 : this.config.difficulty === 'legend' ? 0.28 : 0.38;
    const tx = THREE.MathUtils.clamp((Math.random() - 0.5) * 2 * spreadX + 0.08, -0.78, 0.78);
    const tz = THREE.MathUtils.clamp((d.bounceZ ?? 5.0) + (Math.random() - 0.5) * 1.4, -0.5, 9.0);
    this.marker = { x: tx, z: tz };
    this.bowlAccuracy = this.config.difficulty === 'legend' ? 0.94 : this.config.difficulty === 'easy' ? 0.72 : 0.84;
  }

  setShotDir(id) {
    this.shotDirId = id;
    audio.click();
    this.emitHud();
  }

  shiftShotDir(delta) {
    const idx = SHOT_DIRS.findIndex((d) => d.id === this.shotDirId);
    const next = (idx + delta + SHOT_DIRS.length) % SHOT_DIRS.length;
    this.shotDirId = SHOT_DIRS[next].id;
    audio.click();
    this.emitHud();
  }

  setDelivery(idx) {
    this.deliveryIdx = idx;
    const curB = this.bowlTeam.players[this.currentBowlerIdx];
    const list = DELIVERIES[curB?.type || 'fast'] || DELIVERIES.fast;
    const d = list[idx] || list[0];
    // Snap marker length comfortably as a helpful hint
    this.marker.z = THREE.MathUtils.clamp(d.bounceZ ?? 5.0, -0.5, 9.0);
    this.scene3d.setPitchMarker(this.marker.x, this.marker.z, true);
    audio.click();
    this.emitHud();
  }

  setFieldPreset(key) {
    this.fieldPreset = key;
    this.scene3d.setFieldPositions(FIELD_PRESETS[key].positions);
    audio.click();
    this.emitHud();
  }

  nudgeMarker(dx, dz) {
    if (this.userBatting) return;
    this.marker.x = THREE.MathUtils.clamp(this.marker.x + dx, -1.25, 1.25);
    this.marker.z = THREE.MathUtils.clamp(this.marker.z + dz, -0.5, 9.15);
    this.scene3d.setPitchMarker(this.marker.x, this.marker.z, true);
  }

  selectBowler(playerIdx) {
    if (playerIdx === this.lastBowlerIdx && this.getBowlerList(this.bowlTeam).length > 1) return;
    this.currentBowlerIdx = playerIdx;
    this.deliveryIdx = 0;
    this.ensureStats();
    audio.click();
    this.emitHud();
  }

  // Bowling action trigger: 1st press starts meter, 2nd press releases!
  triggerBowl() {
    if (this.userBatting) return;
    audio.unlock();
    if (this.phase === 'ready') {
      const curB = this.bowlTeam.players[this.currentBowlerIdx];
      const list = DELIVERIES[curB?.type || 'fast'] || DELIVERIES.fast;
      this.activeDelivery = list[this.deliveryIdx] || list[0];
      this.phase = 'meter';
      this.meterRunning = true;
      this.meterVal = 0.05;
      this.meterDir = 1;
      audio.click();
      this.emitHud();
    } else if (this.phase === 'meter') {
      this.meterRunning = false;
      // Sweet spot centered at 0.82
      const dist = Math.abs(this.meterVal - 0.82);
      this.bowlAccuracy = THREE.MathUtils.clamp(1 - dist * 1.45, 0.25, 1);
      audio.click();
      this.startRunup();
    }
  }

  // Batting action trigger
  triggerShot(typeKey) {
    if (!this.userBatting) return;
    if (this.phase !== 'ball' && this.phase !== 'runup') return;
    if (this.hitActive || this.pendingShotType) return;
    audio.unlock();
    const spec = SHOT_TYPES[typeKey] || SHOT_TYPES.ground;
    this.pendingShotType = spec;
    this.swingAnim = spec.anim;
    this.swingProgress = 0.01;

    // If ball is in flight, resolve hit immediately based on timing error
    if (this.phase === 'ball') {
      this.resolveBatterSwing(spec);
    } else {
      // Swung too early during runup
      this.timingGrade = 'EARLY';
    }
  }

  startRunup() {
    this.phase = 'runup';
    this.runupP = 0;
    this.replayFrames = [];
    this.scene3d.striker.root.position.set(-0.62, 0, STRIKER_STUMP_Z - 0.85);
    this.scene3d.poseStriker('backlift', 0);
    this.lastEvent = null;
    this.emitHud();
  }

  releaseBall() {
    this.phase = 'ball';
    this.bounced = false;
    this.hitActive = false;
    this.hitBounced = false;
    const d = this.activeDelivery || DELIVERIES.fast[0];

    // Apply bowling accuracy scatter
    const scatter = (1 - this.bowlAccuracy) * 0.92;
    const tx = THREE.MathUtils.clamp(this.marker.x + (Math.random() - 0.5) * scatter, -1.55, 1.55);
    const tz = THREE.MathUtils.clamp(this.marker.z + (Math.random() - 0.5) * scatter * 1.8, -0.5, 9.2);

    // Ball speed scaled to feel snappy & readable on screen
    const paceBonus = (this.bowlAccuracy - 0.7) * 8;
    const effKmh = d.speed + paceBonus;
    const isSpin = d.speed < 108;
    const vz = isSpin ? 13.8 + (effKmh - 80) * 0.14 : 18.8 + (effKmh - 110) * 0.145;

    const totalDist = STRIKE_Z - RELEASE_Z;
    const bounceDist = Math.max(2.5, tz - RELEASE_Z);
    const tBounce = bounceDist / vz;
    const tTotal = totalDist / vz;

    // Account for air swing drift
    const swingAccel = d.swing * 0.62;
    const xDrift = 0.5 * swingAccel * tBounce * tBounce;
    const vx = (tx - RELEASE_X - xDrift) / tBounce;
    const vy = (BALL_R - RELEASE_Y + 0.5 * GRAVITY * tBounce * tBounce) / tBounce;

    this.ballPos.set(RELEASE_X, RELEASE_Y, RELEASE_Z);
    this.ballVel.set(vx, vy, vz);
    this.ballSwingAccel = swingAccel;
    this.releaseMs = performance.now();
    this.arrivalMs = this.releaseMs + tTotal * 1000;
    this.currentBallTrailColor = isSpin ? '#38bdf8' : effKmh > 140 ? '#fb7185' : '#ffffff';
    this.scene3d.setBallPos(this.ballPos);

    // If AI is batting, schedule its swing decision
    if (!this.userBatting) {
      const skill = (this.batTeam.players[this.strikerIdx]?.bat || 82) / 100;
      const diffMod = this.config.difficulty === 'easy' ? 0.55 : this.config.difficulty === 'legend' ? 0.96 : 0.78;
      this.aiSwingPlan = {
        timeMs: this.arrivalMs + (Math.random() - 0.5) * (1 - skill * diffMod) * 320,
        shotKey: this.chooseAiShot(d, tz),
        dirAngle: this.chooseAiDir(tx)
      };
    }

    this.emitHud();
  }

  chooseAiShot(d, tz) {
    const reqRR = this.target ? ((this.target - this.runs) / Math.max(1, this.config.overs * 6 - this.balls)) * 6 : 9;
    const r = Math.random();
    if (tz > 7.8 && this.bowlAccuracy > 0.85 && r < 0.38) return 'defend';
    if (reqRR > 11 || r < 0.34) return 'loft';
    if (r < 0.74) return 'ground';
    return 'special';
  }

  chooseAiDir(tx) {
    const options = tx > 0.1 ? [25, 48, 82, 0] : [-25, -48, -82, 0];
    return options[Math.floor(Math.random() * options.length)];
  }

  resolveBatterSwing(spec, overrideDirAngle = null, forcedErrMs = null) {
    const now = performance.now();
    const errMs = forcedErrMs !== null ? forcedErrMs : now - this.arrivalMs;
    const absErr = Math.abs(errMs);
    const batRating = (this.batTeam.players[this.strikerIdx]?.bat || 85) / 100;

    // If swung way too early or way too late -> Swing & Miss!
    if (absErr > spec.windowMs * 1.48) {
      this.timingGrade = errMs < 0 ? 'TOO EARLY' : 'TOO LATE';
      this.swingProgress = 0.01;
      this.emitHud();
      return;
    }

    let grade = 'MISTIMED';
    let quality = 0.36;
    if (absErr <= spec.sweetMs) {
      grade = 'PERFECT!';
      quality = 1.0;
    } else if (absErr <= spec.windowMs * 0.72) {
      grade = 'GOOD';
      quality = 0.78;
    } else {
      grade = errMs < 0 ? 'EARLY' : 'LATE';
      quality = 0.54;
    }

    this.timingGrade = grade;
    this.hitActive = true;
    this.hitBounced = false;
    this.phase = 'hit';
    this.hitStartPos.copy(this.ballPos);

    const dirSpec = SHOT_DIRS.find((d) => d.id === this.shotDirId) || SHOT_DIRS[0];
    let deg = overrideDirAngle !== null ? overrideDirAngle : dirSpec.angle;
    // Slight angle bias for early/late shots
    if (grade === 'EARLY') deg -= 18;
    if (grade === 'LATE') deg += 20;
    if (grade === 'MISTIMED') deg += (Math.random() - 0.5) * 42;

    const rad = THREE.MathUtils.degToRad(deg);
    const powerScale = (0.75 + batRating * 0.32) * spec.power * (0.48 + quality * 0.62);

    // Compute realistic launch speed & elevation
    let speed = 34 * powerScale;
    let elevDeg = THREE.MathUtils.lerp(spec.elevMin, spec.elevMax, 0.35 + quality * 0.55);

    // Bad timing on loft pops up a catchable skier!
    if ((spec.id === 'loft' || spec.id === 'special') && quality < 0.6) {
      speed *= 0.62;
      elevDeg = 46 + Math.random() * 12;
    }
    if (grade === 'MISTIMED' && Math.random() < 0.34) {
      // Edge toward keeper/slip
      deg = 128 + (Math.random() - 0.5) * 40;
      speed = 13 + Math.random() * 8;
      elevDeg = 22 + Math.random() * 14;
    }

    const rFinal = THREE.MathUtils.degToRad(deg);
    const eRad = THREE.MathUtils.degToRad(elevDeg);
    const hSpeed = speed * Math.cos(eRad);

    // Direction 0° points toward bowler (-Z). +90° points Off-side (+X).
    this.ballVel.set(Math.sin(rFinal) * hSpeed, speed * Math.sin(eRad), -Math.cos(rFinal) * hSpeed);
    this.currentBallTrailColor =
      spec.id === 'loft' || spec.id === 'special'
        ? quality >= 0.78 ? '#facc15' : '#38bdf8'
        : quality >= 0.78 ? '#a3e635' : '#ffffff';

    audio.batHit(quality);
    if (quality >= 0.8 && (spec.id === 'loft' || spec.id === 'special')) {
      this.scene3d.camShake = 0.24;
    }
    this.scene3d.setPitchMarker(0, 0, false);
    this.emitHud();
  }

  recordReplayFrame() {
    this.replayFrames.push({
      bx: this.ballPos.x,
      by: this.ballPos.y,
      bz: this.ballPos.z,
      sAnim: this.swingAnim,
      sProg: this.swingProgress,
      bowlerZ: this.scene3d.bowler.root.position.z,
      runP: this.runupP,
      broken: this.scene3d.stumpBroken,
      trail: this.currentBallTrailColor
    });
    if (this.replayFrames.length > 260) this.replayFrames.shift();
  }

  playReplay() {
    if (this.replayFrames.length < 15) return;
    audio.click();
    this.phaseBeforeReplay = this.phase;
    this.phase = 'replay';
    this.replayIdx = 0;
    this.scene3d.resetStumps();
    this.scene3d.clearTrail();
    this.emitHud();
  }

  finishBall(runs, outcomeType, subText = '') {
    if (this.phase === 'outcome') return;
    this.phase = 'outcome';
    this.outcomeTimer = outcomeType === 'W' || runs >= 4 ? 2.45 : 1.75;

    const bat = this.batStats[this.strikerIdx];
    const bwl = this.bowlStats[this.currentBowlerIdx];
    const legal = outcomeType !== 'WD' && outcomeType !== 'NB';

    if (legal) {
      this.balls += 1;
      if (bat) bat.b += 1;
      if (bwl) bwl.oBalls += 1;
    }

    this.runs += runs;
    if (bwl) bwl.r += runs;
    if (bat && outcomeType !== 'WD') bat.r += runs;

    let label = runs === 0 ? 'DOT' : `${runs} RUN${runs > 1 ? 'S' : ''}`;
    let color = '#e2e8f0';
    let pill = outcomeType === 'WD' ? 'Wd' : outcomeType === 'NB' ? 'Nb' : runs === 0 ? '•' : String(runs);

    if (outcomeType === 'W') {
      this.wickets += 1;
      if (bat) bat.out = true;
      if (bwl) bwl.w += 1;
      label = subText === 'BOWLED' ? 'BOWLED!' : 'WICKET!';
      color = '#ef4444';
      pill = 'W';
      audio.stumps();
      audio.crowdCheer(0.9);
      audio.stinger('wicket');
      this.commentary = pick(COMMENTARY.wicket);
    } else if (runs === 6) {
      if (bat) bat.f6 += 1;
      if (this.userBatting) this.save.sixes += 1;
      label = 'SIX!';
      color = '#facc15';
      audio.crowdCheer(1.0);
      audio.stinger('six');
      this.scene3d.spawnFireworks(new THREE.Vector3(this.ballPos.x * 0.5, 16, this.ballPos.z * 0.5), 48);
      this.commentary = pick(COMMENTARY.six);
    } else if (runs === 4) {
      if (bat) bat.f4 += 1;
      if (this.userBatting) this.save.fours += 1;
      label = 'FOUR!';
      color = '#a3e635';
      audio.crowdCheer(0.75);
      audio.stinger('four');
      this.commentary = pick(COMMENTARY.four);
    } else if (outcomeType === 'WD') {
      label = 'WIDE +1';
      color = '#fb923c';
      this.commentary = pick(COMMENTARY.wide);
    } else if (runs > 0) {
      this.commentary = pick(COMMENTARY.run);
      audio.crowdCheer(0.3);
    } else {
      this.commentary = pick(COMMENTARY.dot);
    }

    const hitDist = this.hitActive ? Math.round(Math.hypot(this.ballPos.x, this.ballPos.z - STRIKE_Z)) : 0;
    this.lastEvent = {
      badge: label,
      sub: subText || (runs === 6 ? `${hitDist}m MAXIMUM` : runs === 4 ? `${hitDist}m BOUNDARY` : this.timingGrade || ''),
      color,
      dist: hitDist
    };

    this.thisOver.push(pill);
    this.scene3d.updateJumbotron(
      `${this.batTeam.short} ${this.runs}/${this.wickets}`,
      label,
      this.lastEvent.sub || `${Math.floor(this.balls / 6)}.${this.balls % 6} OVS`
    );

    // Rotate strike on odd runs
    if (legal && runs % 2 === 1 && outcomeType !== 'W') {
      const tmp = this.strikerIdx;
      this.strikerIdx = this.nonStrikerIdx;
      this.nonStrikerIdx = tmp;
    }

    // Bring in next batter on wicket
    if (outcomeType === 'W' && this.wickets < 10) {
      this.strikerIdx = this.nextBatIdx;
      this.nextBatIdx += 1;
      this.ensureStats();
    }

    // End of over swap
    if (legal && this.balls % 6 === 0) {
      const tmp = this.strikerIdx;
      this.strikerIdx = this.nonStrikerIdx;
      this.nonStrikerIdx = tmp;
      this.lastBowlerIdx = this.currentBowlerIdx;
      const bowlers = this.getBowlerList(this.bowlTeam);
      const nextB = bowlers.find((b) => b.idx !== this.lastBowlerIdx) || bowlers[0];
      if (nextB) this.currentBowlerIdx = nextB.idx;
      this.thisOver = [];
      if (this.balls >= 6 && this.fieldPreset === 'powerplay') {
        this.fieldPreset = 'balanced';
      }
      if (this.balls === (this.config.overs - 1) * 6) {
        this.fieldPreset = 'death';
      }
      this.ensureStats();
    }

    saveData(this.save);
    this.emitHud();
  }

  checkInningsOrMatchEnd() {
    const maxBalls = this.config.overs * 6;
    const chased = this.innings === 2 && this.runs >= this.target;
    const allOut = this.wickets >= 10;
    const oversDone = this.balls >= maxBalls;

    if (chased || allOut || oversDone) {
      this.innsSummary.push({
        team: this.batTeam,
        runs: this.runs,
        wickets: this.wickets,
        balls: this.balls,
        batStats: Object.values(this.batStats),
        bowlStats: Object.values(this.bowlStats)
      });

      if (this.userBatting && this.runs > this.save.highScore) {
        this.save.highScore = this.runs;
      }

      if (this.innings === 1) {
        this.target = this.runs + 1;
        this.phase = 'innings_break';
        this.commentary = `Innings complete! ${this.batTeam.name} scored ${this.runs}/${this.wickets}. Target: ${this.target}.`;
        this.emitHud();
      } else {
        this.phase = 'result';
        this.save.matches += 1;
        const first = this.innsSummary[0];
        const second = this.innsSummary[1];
        let resultMsg = 'MATCH TIED!';
        let won = false;
        if (second.runs > first.runs) {
          resultMsg = `${second.team.name} won by ${10 - second.wickets} wickets!`;
          won = second.team.id === this.userTeam.id;
        } else if (first.runs > second.runs) {
          resultMsg = `${first.team.name} won by ${first.runs - second.runs} runs!`;
          won = first.team.id === this.userTeam.id;
        }
        if (won) {
          this.save.wins += 1;
          audio.stinger('win');
          this.scene3d.spawnFireworks(new THREE.Vector3(0, 18, -32), 64);
        }
        this.matchResult = { msg: resultMsg, won };
        this.commentary = resultMsg;
        saveData(this.save);
        this.emitHud();
      }
      return true;
    }
    return false;
  }

  loop(now) {
    const dt = Math.min(0.04, (now - this.lastFrame) / 1000);
    this.lastFrame = now;

    if (!this.paused) {
      this.update(dt, now);
    }

    // Update camera
    const isHitCam = this.phase === 'hit' || (this.phase === 'outcome' && this.hitActive);
    const camMode = (this.phase === 'menu' || this.phase === 'toss')
      ? 'orbit'
      : !this.userBatting && ['ready', 'meter', 'runup'].includes(this.phase)
        ? 'bowling'
        : this.config.camera;
    this.scene3d.updateCamera(
      dt,
      camMode,
      isHitCam || this.phase === 'replay' ? this.ballPos : null,
      this.phase === 'ball' || this.phase === 'hit',
      isHitCam,
      this.phase === 'replay'
    );
    this.scene3d.stepEffects(dt);
    this.scene3d.render();

    this.hudTick += dt;
    if (this.hudTick >= 0.05 && ['ball', 'meter', 'hit'].includes(this.phase)) {
      this.hudTick = 0;
      this.emitHud();
    }

    requestAnimationFrame((t) => this.loop(t));
  }

  update(dt, now) {
    // Menu idle camera orbit vibe
    if (this.phase === 'menu' || this.phase === 'toss') {
      this.scene3d.poseStriker('idle', 0);
      return;
    }

    // Bowling accuracy meter oscillation
    if (this.phase === 'meter' && this.meterRunning) {
      this.meterVal += this.meterDir * dt * 1.48;
      if (this.meterVal >= 1) { this.meterVal = 1; this.meterDir = -1; }
      if (this.meterVal <= 0) { this.meterVal = 0; this.meterDir = 1; }
    }

    // Auto start run-up when user is batting
    if (this.phase === 'ready' && this.userBatting) {
      this.aiNextBallTimer -= dt;
      this.scene3d.poseStriker('idle', 0);
      if (this.aiNextBallTimer <= 0) {
        this.startRunup();
      }
    }

    // Bowler run-up
    if (this.phase === 'runup') {
      this.runupP += dt * 1.15;
      const bz = THREE.MathUtils.lerp(BOWLER_STUMP_Z - 7.4, RELEASE_Z, Math.min(1, this.runupP));
      this.scene3d.bowler.root.position.z = bz;
      this.scene3d.poseBowler(Math.min(1, this.runupP), true);
      this.ballPos.set(this.scene3d.bowler.root.position.x - 0.28, 1.45 + Math.sin(this.runupP * Math.PI) * 0.6, bz + 0.1);
      this.scene3d.setBallPos(this.ballPos);
      this.recordReplayFrame();
      if (this.runupP >= 1) {
        this.releaseBall();
      }
    }

    // Ball approaching striker
    if (this.phase === 'ball') {
      const totalMs = Math.max(100, this.arrivalMs - this.releaseMs);
      this.timingRatio = THREE.MathUtils.clamp((now - this.releaseMs) / totalMs, 0, 1.15);

      // Swing in air before bounce
      if (!this.bounced) {
        this.ballVel.x += this.ballSwingAccel * dt;
      }
      this.ballVel.y -= GRAVITY * dt;
      this.ballPos.addScaledVector(this.ballVel, dt);

      // Pitch bounce!
      if (!this.bounced && this.ballPos.y <= BALL_R) {
        this.ballPos.y = BALL_R;
        this.bounced = true;
        const d = this.activeDelivery || DELIVERIES.fast[0];
        this.ballVel.y = Math.abs(this.ballVel.y) * d.bounce;
        // Seam / spin kick off the pitch
        this.ballVel.x += d.spin * 0.92;
        audio.pitchBounce();
      }

      // Advance swing animation if started early
      if (this.swingProgress > 0) {
        this.swingProgress = Math.min(1, this.swingProgress + dt * 3.8);
        this.scene3d.poseStriker(this.swingAnim, this.swingProgress);
      }

      // AI Batter swing trigger
      if (!this.userBatting && this.aiSwingPlan && now >= this.aiSwingPlan.timeMs) {
        const plan = this.aiSwingPlan;
        this.aiSwingPlan = null;
        this.swingAnim = SHOT_TYPES[plan.shotKey].anim;
        this.swingProgress = 0.01;
        this.resolveBatterSwing(SHOT_TYPES[plan.shotKey], plan.dirAngle, now - this.arrivalMs);
      }

      this.scene3d.setBallPos(this.ballPos);
      this.scene3d.pushTrail(this.ballPos, this.currentBallTrailColor);
      this.recordReplayFrame();

      // Check bowled / wide / keeper collection if not hit
      if (this.phase === 'ball' && this.ballPos.z >= STRIKER_STUMP_Z) {
        if (Math.abs(this.ballPos.x) < 0.24 && this.ballPos.y < 0.78) {
          this.scene3d.breakStumps(this.ballVel, 'striker');
          this.finishBall(0, 'W', 'BOWLED');
        } else if (this.ballPos.z >= STRIKER_STUMP_Z + 2.8) {
          if (Math.abs(this.ballPos.x) > 1.05) {
            this.finishBall(1, 'WD', 'WIDE BALL');
          } else {
            this.finishBall(0, 'DOT', this.swingProgress > 0 ? 'PLAYED & MISSED' : 'DOT BALL');
          }
        }
      }
    }

    // Ball flying after bat contact
    if (this.phase === 'hit') {
      if (this.swingProgress > 0 && this.swingProgress < 1) {
        this.swingProgress = Math.min(1, this.swingProgress + dt * 3.1);
        this.scene3d.poseStriker(this.swingAnim, this.swingProgress);
      }

      this.ballVel.y -= GRAVITY * dt;
      // Air drag
      this.ballVel.x *= Math.pow(0.92, dt);
      this.ballVel.z *= Math.pow(0.92, dt);
      this.ballPos.addScaledVector(this.ballVel, dt);

      if (this.ballPos.y <= BALL_R) {
        this.ballPos.y = BALL_R;
        this.hitBounced = true;
        this.ballVel.y = Math.abs(this.ballVel.y) * 0.42;
        this.ballVel.x *= 0.8;
        this.ballVel.z *= 0.8;
      }

      // Grass rolling friction
      if (this.ballPos.y < 0.14) {
        this.ballVel.x *= Math.pow(0.28, dt);
        this.ballVel.z *= Math.pow(0.28, dt);
      }

      // Animate closest fielders chasing ball
      let caughtBy = null;
      let stoppedByFielder = false;
      const distFromOrigin = Math.hypot(this.ballPos.x, this.ballPos.z);

      this.scene3d.fielders.forEach((f) => {
        const d = Math.hypot(f.root.position.x - this.ballPos.x, f.root.position.z - this.ballPos.z);
        if (d < 22) {
          const dir = new THREE.Vector3(this.ballPos.x - f.root.position.x, 0, this.ballPos.z - f.root.position.z).normalize();
          f.root.position.addScaledVector(dir, 7.2 * dt);
          f.root.lookAt(this.ballPos.x, 0, this.ballPos.z);
          if (!this.hitBounced && this.ballPos.y > 0.2 && this.ballPos.y < 2.25 && d < 1.38 && distFromOrigin > 8) {
            caughtBy = 'CAUGHT!';
          } else if (this.hitBounced && d < 1.25 && this.ballPos.y < 1.3 && Math.hypot(this.ballVel.x, this.ballVel.z) < 22) {
            stoppedByFielder = true;
          }
        }
      });

      // Keeper catch check
      const kd = Math.hypot(this.scene3d.keeper.root.position.x - this.ballPos.x, this.scene3d.keeper.root.position.z - this.ballPos.z);
      if (!this.hitBounced && this.ballPos.z > STRIKER_STUMP_Z + 1.0 && kd < 1.55 && this.ballPos.y < 2.0) {
        caughtBy = 'CAUGHT BEHIND!';
      }

      this.scene3d.setBallPos(this.ballPos);
      this.scene3d.pushTrail(this.ballPos, this.currentBallTrailColor);
      this.recordReplayFrame();

      if (caughtBy) {
        this.finishBall(0, 'W', caughtBy);
      } else if (distFromOrigin >= BOUNDARY_R) {
        if (!this.hitBounced) {
          this.finishBall(6, '6', `${Math.round(distFromOrigin)}m SIX!`);
        } else {
          this.finishBall(4, '4', `${Math.round(distFromOrigin)}m FOUR!`);
        }
      } else if (stoppedByFielder || (this.hitBounced && Math.hypot(this.ballVel.x, this.ballVel.z) < 1.85)) {
        // Estimate fair runs based on hit distance
        const runs = distFromOrigin > 44 ? 3 : distFromOrigin > 26 ? 2 : distFromOrigin > 9.5 ? 1 : 0;
        this.finishBall(runs, runs === 0 ? 'DOT' : String(runs), runs > 0 ? `FIELDED • ${runs} RUN${runs > 1 ? 'S' : ''}` : 'NO RUN');
      }
    }

    // Outcome pause -> next ball or innings break
    if (this.phase === 'outcome') {
      this.outcomeTimer -= dt;
      if (this.outcomeTimer <= 0) {
        if (!this.checkInningsOrMatchEnd()) {
          this.prepareNextBall();
        }
      }
    }

    // Slow-mo 3D Action Replay
    if (this.phase === 'replay') {
      this.replayIdx += dt * 28; // ~0.46x slow motion
      const idx = Math.floor(this.replayIdx);
      if (idx >= this.replayFrames.length) {
        this.phase = this.phaseBeforeReplay;
        this.emitHud();
        return;
      }
      const f = this.replayFrames[idx];
      this.ballPos.set(f.bx, f.by, f.bz);
      this.scene3d.setBallPos(this.ballPos);
      this.scene3d.pushTrail(this.ballPos, f.trail);
      this.scene3d.poseStriker(f.sAnim, f.sProg);
      this.scene3d.bowler.root.position.z = f.bowlerZ;
      this.scene3d.poseBowler(f.runP, f.runP > 0 && f.runP < 1);
      if (f.broken && !this.scene3d.stumpBroken) {
        this.scene3d.breakStumps(new THREE.Vector3(0, 1, 14), 'striker');
      }
    }
  }

  emitHud() {
    const bt = this.batTeam;
    const bw = this.bowlTeam;
    const striker = this.batStats[this.strikerIdx] || { name: bt.players[this.strikerIdx]?.name || '-', r: 0, b: 0 };
    const nonStriker = this.batStats[this.nonStrikerIdx] || { name: bt.players[this.nonStrikerIdx]?.name || '-', r: 0, b: 0 };
    const bowlerObj = bw.players[this.currentBowlerIdx] || bw.players[8];
    const bowlerStat = this.bowlStats[this.currentBowlerIdx] || { name: bowlerObj?.name || '-', oBalls: 0, r: 0, w: 0 };
    const maxBalls = this.config.overs * 6;
    const ballsLeft = Math.max(0, maxBalls - this.balls);
    const rr = this.balls > 0 ? ((this.runs / this.balls) * 6).toFixed(2) : '0.00';
    const rrr = this.target && ballsLeft > 0 ? (((this.target - this.runs) / ballsLeft) * 6).toFixed(2) : null;

    this.onHud({
      phase: this.phase,
      paused: this.paused,
      innings: this.innings,
      userBatting: this.userBatting,
      config: { ...this.config },
      save: { ...this.save },
      batTeam: bt,
      bowlTeam: bw,
      runs: this.runs,
      wickets: this.wickets,
      balls: this.balls,
      maxBalls,
      target: this.target,
      need: this.target ? Math.max(0, this.target - this.runs) : null,
      ballsLeft,
      rr,
      rrr,
      thisOver: [...this.thisOver],
      striker,
      nonStriker,
      bowler: bowlerStat,
      bowlerType: bowlerObj?.type || 'fast',
      bowlersList: this.getBowlerList(bw),
      currentBowlerIdx: this.currentBowlerIdx,
      lastBowlerIdx: this.lastBowlerIdx,
      deliveries: DELIVERIES[bowlerObj?.type || 'fast'] || DELIVERIES.fast,
      deliveryIdx: this.deliveryIdx,
      fieldPreset: this.fieldPreset,
      shotDirId: this.shotDirId,
      timingRatio: this.timingRatio,
      timingGrade: this.timingGrade,
      meterVal: this.meterVal,
      lastEvent: this.lastEvent,
      commentary: this.commentary,
      tossResult: this.tossResult,
      innsSummary: this.innsSummary,
      matchResult: this.matchResult,
      canReplay: this.replayFrames.length > 15 && this.phase === 'outcome'
    });
  }
}
