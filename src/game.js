import * as THREE from 'three';
import {
  TEAMS,
  STADIUMS,
  TOURNAMENTS,
  DIFFICULTY_CFG,
  SHOT_DIRS,
  SHOT_TYPES,
  DELIVERIES,
  FIELD_PRESETS,
  COMMENTARY,
  pick
} from './data.js';
import {
  loadCareer,
  createCareer,
  updateCareerPrefs,
  upgradeCareerSkill,
  getCareerTier,
  applyCareerMatchResult,
  loadTournament,
  createTournament,
  recordTournamentResult,
  simulateRemainingInnings
} from './career.js';
import { audio } from './audio.js';
import { tryLoadBundledRealModels, loadLocalGlbFile, playRealAnim } from './model_loader.js';
import { CricketScene, STRIKER_STUMP_Z, BOWLER_STUMP_Z } from './scene.js';

const GRAVITY = 14.5;
const STRIKE_Z = STRIKER_STUMP_Z - 1.25;
const RELEASE_Z = BOWLER_STUMP_Z + 0.9;
const RELEASE_Y = 2.08;
const RELEASE_X = 0.56;
const BALL_R = 0.072;
const STORE_KEY = 'crease24_save_v2';

function loadSave() {
  try {
    const d = Object.assign(
      {
        wins: 0, matches: 0, sixes: 0, fours: 0, highScore: 0,
        camera: 'batsman', lighting: 'night', stadium: 'wankhede',
        batDiff: 'pro', bowlDiff: 'pro', sound: true,
        voiceComm: false, runMode: 'manual', controlsMode: 'buttons', ttsV4Off: false
      },
      JSON.parse(localStorage.getItem(STORE_KEY) || '{}')
    );
    // One-time reset so browsers upgrading from v3.0 don't keep robotic TTS enabled
    if (!d.ttsV4Off) { d.voiceComm = false; d.ttsV4Off = true; }
    return d;
  } catch {
    return {
      wins: 0, matches: 0, sixes: 0, fours: 0, highScore: 0,
      camera: 'batsman', lighting: 'night', stadium: 'wankhede',
      batDiff: 'pro', bowlDiff: 'pro', sound: true,
      voiceComm: false, runMode: 'manual', controlsMode: 'buttons', ttsV4Off: true
    };
  }
}

function saveData(d) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch {}
}

export class CricketGame {
  constructor(canvas, onHud) {
    this.scene3d = new CricketScene(canvas);
    this.onHud = onHud;
    this.save = loadSave();
    this.career = loadCareer();
    this.tournament = loadTournament();

    audio.setEnabled(this.save.sound);

    this.config = {
      mode: 'quick', // quick | career | tournament
      userTeamId: 'IND',
      oppTeamId: 'AUS',
      overs: 10,
      isTest: false,
      whites: false,
      ballColor: 'white',
      stadium: this.save.stadium || 'wankhede',
      lighting: this.save.lighting || 'night',
      camera: this.save.camera || 'batsman',
      batDiff: this.save.batDiff || 'pro',
      bowlDiff: this.save.bowlDiff || 'pro'
    };

    this.scene3d.cameraMode = this.config.camera;
    this.scene3d.setStadium(this.config.stadium);
    this.scene3d.setLighting(this.config.lighting);
    this.scene3d.setBallColor('white');

    // Match state
    this.phase = 'menu'; // menu | toss | ready | meter | runup | ball | hit | outcome | innings_break | result | replay
    this.innings = 1;
    this.maxInnings = 2; // 2 for LOI, 4 for Test!
    this.target = null;
    this.userBatting = true;
    this.paused = false;

    // Ad modal & DRS state
    this.adModal = null;
    this.drsModal = null; // { pitching, impact, wickets, ultraEdge, verdict, pending }
    this.drsReviews = { bat: 1, bowl: 1 };
    this.lastWicketInfo = null;
    this.lastTimingMs = null;

    // Manual Running Between Wickets (1 run per R press, live Safe/Tight/Danger!)
    this.manualRunActive = false;
    this.manualRunsTaken = 0; // completed runs
    this.isRunningNow = false; // currently sprinting across pitch
    this.runProgress = 0; // 0..1 across 22 yards
    this.runCall = 'SAFE'; // 'SAFE' | 'TIGHT' | 'DANGER'
    this.throwEta = 3.0; // seconds until ball reaches stumps
    this.runBallDist = 0;
    this.runThrowStarted = false;
    this.swipeStart = null;

    // Selections
    this.shotDirId = 'straight';
    this.pendingShotType = null;
    this.deliveryIdx = 0;
    this.fieldPreset = 'powerplay';
    this.customFieldPositions = null; // User-dragged custom coordinates for all 9 fielders!
    this.fieldEditorOpen = false;
    this.marker = { x: 0.12, z: 5.2 };

    // Live ball physics
    this.ballPos = new THREE.Vector3(RELEASE_X, RELEASE_Y, RELEASE_Z);
    this.ballVel = new THREE.Vector3();
    this.ballSwingAccel = 0;
    this.bounced = false;
    this.hitActive = false;
    this.hitBounced = false;
    this.activeDelivery = null;
    this.arrivalMs = 0;
    this.releaseMs = 0;
    this.timingRatio = 0;
    this.timingGrade = null;
    this.swingAnim = 'idle';
    this.swingProgress = 0;
    this.runupP = 0;
    this.outcomeTimer = 0;
    this.lastEvent = null;
    this.lastSpeedKmh = null;
    this.commentary = 'Welcome to Crease 24! Choose mode, stadium & step onto the pitch.';
    this.currentBallTrailColor = '#ffffff';
    this.lastShotAngle = 0;

    // Bowling meter
    this.meterVal = 0;
    this.meterDir = 1;
    this.meterRunning = false;
    this.bowlAccuracy = 0.85;

    // Replay & Broadcast Archives
    this.replayFrames = [];
    this.overReplays = []; // Last 6 balls full 3D slow-mo replays!
    this.hawkBalls = []; // Hawk-Eye Pitch Map & Beehive data
    this.replayIdx = 0;
    this.phaseBeforeReplay = 'ready';
    this.cutscene = null; // 'crowd' | 'commbox' | null
    this.cutsceneTimer = 0;
    this.hawkModalOpen = false;
    this.partnership = { runs: 0, balls: 0, p1Name: '-', p1Runs: 0, p2Name: '-', p2Runs: 0 };

    // Wagon wheel & summaries
    this.wagonShots = [];
    this.innsSummary = [];
    this.careerReward = null;
    this.matchResult = null;
    this.userMatchStats = { runs: 0, balls: 0, f4: 0, f6: 0, wickets: 0 };

    // AI
    this.aiNextBallTimer = 0;
    this.aiSwingPlan = null;
    this.draggingPitch = false;

    this.resetInningsData();
    this.applySceneTeams();
    this._bindCanvas(canvas);
    this.lastFrame = performance.now();
    this.hudTick = 0;
    this.emitHud();
    // Auto-load ALL 13 real 53-bone CC0 human athletes from ./assets/models/!
    tryLoadBundledRealModels(this.scene3d, this.batTeam, this.bowlTeam, this.config.whites).then((loaded) => {
      if (loaded.length) {
        this.applySceneTeams();
        this.commentary = `Loaded ${loaded.join(', ')}!`;
        this.emitHud();
      }
    }).catch(() => {});
    requestAnimationFrame((t) => this.loop(t));
  }

  async importLocalGlb(file, slot) {
    try {
      const clips = await loadLocalGlbFile(file, slot, this.scene3d);
      this.commentary = `Loaded ${file.name} (${slot}) • ${clips} animation clip(s)`;
      this.emitHud();
      return { ok: true, clips };
    } catch (e) {
      this.commentary = `Failed to load ${file.name}: invalid .glb/.gltf`;
      this.emitHud();
      return { ok: false };
    }
  }

  _bindCanvas(canvas) {
    const moveMarker = (cx, cy) => {
      if (this.userBatting || !['ready', 'meter'].includes(this.phase)) return;
      const pt = this.scene3d.raycastPitch(cx, cy);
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
      } else if (this.userBatting && this.save.controlsMode === 'swipe' && (this.phase === 'ball' || this.phase === 'runup')) {
        this.swipeStart = { x: e.clientX, y: e.clientY };
      }
    });
    canvas.addEventListener('pointermove', (e) => { if (this.draggingPitch) moveMarker(e.clientX, e.clientY); });
    window.addEventListener('pointerup', (e) => {
      this.draggingPitch = false;
      if (this.swipeStart && this.userBatting && this.save.controlsMode === 'swipe') {
        const dx = e.clientX - this.swipeStart.x;
        const dy = e.clientY - this.swipeStart.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 28) {
          // Pick closest shot direction from swipe vector
          const ang = (Math.atan2(dx, -dy) * 180) / Math.PI;
          let best = SHOT_DIRS[0], bd = 999;
          SHOT_DIRS.forEach((d) => {
            const diff = Math.abs(d.angle - ang);
            if (diff < bd) { bd = diff; best = d; }
          });
          this.shotDirId = best.id;
          this.triggerShot(dist > 110 ? 'loft' : 'ground');
        }
      }
      this.swipeStart = null;
    });
  }

  getTeamById(id) {
    return TEAMS.find((t) => t.id === id) || TEAMS[0];
  }

  // Clone team & inject Career Player at top/all-rounder slot when playing Career mode!
  _buildActiveTeam(teamId, isUserTeam) {
    const base = this.getTeamById(teamId);
    if (!isUserTeam || this.config.mode !== 'career' || !this.career) return base;
    const players = base.players.map((p) => ({ ...p }));
    const c = this.career;
    const slot = c.role === 'BAT' ? 0 : c.role === 'AR' ? 3 : 8;
    players[slot] = {
      name: `${c.name} ★`,
      role: c.role,
      bat: Math.round((c.skills.timing + c.skills.power) / 2),
      bowl: c.skills.bowling,
      type: (c.role === 'BAT' && !c.allowBowlOverride) ? undefined : (players[slot]?.type || 'fast'),
      isCareer: true,
      leftHanded: c.batHand === 'LHB',
      stance: c.stance || 'orthodox',
      num: c.jerseyNum || 18,
      h: 1.01
    };
    return { ...base, players };
  }

  get userTeam() { return this._buildActiveTeam(this.config.userTeamId, true); }
  get oppTeam() { return this._buildActiveTeam(this.config.oppTeamId, false); }
  get batTeam() {
    return this.userBatting ? this.userTeam : this.oppTeam;
  }
  get bowlTeam() {
    return this.batTeam.id === this.userTeam.id && this.userBatting ? this.oppTeam : this.userTeam;
  }
  get stadiumObj() { return STADIUMS[this.config.stadium] || STADIUMS.wankhede; }

  getBowlerList(team) {
    const canOverride = this.config.mode === 'career' && this.career?.allowBowlOverride;
    return team.players
      .map((p, idx) => ({ ...p, idx }))
      .filter((p) => p.type || (canOverride && p.isCareer))
      .sort((a, b) => (b.isCareer ? 1 : 0) - (a.isCareer ? 1 : 0) || b.bowl - a.bowl);
  }

  resetInningsData() {
    this.runs = 0;
    this.wickets = 0;
    this.balls = 0;
    this.thisOver = [];
    this.strikerIdx = 0;
    this.nonStrikerIdx = 1;
    this.nextBatIdx = 2;
    this.lastBowlerIdx = -1;
    this.batStats = {};
    this.bowlStats = {};
    this.wagonShots = [];
    this.hawkBalls = [];
    this.overReplays = [];
    const bowlers = this.getBowlerList(this.bowlTeam);
    this.currentBowlerIdx = bowlers.length ? bowlers[0].idx : 8;
    this.ensureStats();
    this.partnership = {
      runs: 0, balls: 0,
      p1Name: this.batTeam.players[this.strikerIdx]?.name || '-', p1Runs: 0,
      p2Name: this.batTeam.players[this.nonStrikerIdx]?.name || '-', p2Runs: 0
    };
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

  getActiveFieldPositions() {
    return this.customFieldPositions || FIELD_PRESETS[this.fieldPreset].positions;
  }

  applySceneTeams() {
    this.scene3d.applyTeamColors(this.batTeam, this.bowlTeam, this.config.whites);
    this.scene3d.applyPlayerVisuals(
      this.batTeam.players[this.strikerIdx],
      this.batTeam.players[this.nonStrikerIdx],
      this.bowlTeam.players[this.currentBowlerIdx]
    );
    this.scene3d.setBallColor(this.config.ballColor);
    this.scene3d.setFieldPositions(this.getActiveFieldPositions());
    this.scene3d.updateJumbotron(
      `${this.batTeam.short} VS ${this.bowlTeam.short}`,
      `${this.runs}/${this.wickets}`,
      `${Math.floor(this.balls / 6)}.${this.balls % 6} OV • ${this.config.isTest ? 'TEST MATCH' : this.config.overs + ' OV'}`
    );
  }

  setConfig(partial) {
    Object.assign(this.config, partial);
    if (this.config.userTeamId === this.config.oppTeamId) {
      const alt = TEAMS.find((t) => t.id !== this.config.userTeamId);
      if (alt) this.config.oppTeamId = alt.id;
    }
    if (partial.stadium) {
      this.scene3d.setStadium(partial.stadium);
      this.save.stadium = partial.stadium;
      if (!partial.lighting) {
        const dl = STADIUMS[partial.stadium]?.defaultLight;
        if (dl) { this.config.lighting = dl; this.scene3d.setLighting(dl); }
      }
    }
    if (partial.lighting) {
      this.scene3d.setLighting(partial.lighting);
      this.save.lighting = partial.lighting;
    }
    if (partial.camera) {
      this.scene3d.cameraMode = partial.camera;
      this.save.camera = partial.camera;
    }
    if (partial.batDiff) this.save.batDiff = partial.batDiff;
    if (partial.bowlDiff) this.save.bowlDiff = partial.bowlDiff;
    if (partial.isTest !== undefined) {
      this.config.whites = partial.isTest;
      this.config.ballColor = partial.isTest ? 'red' : 'white';
      this.config.overs = partial.isTest ? 90 : (this.config.overs === 90 ? 10 : this.config.overs);
    }
    saveData(this.save);
    this.applySceneTeams();
    this.emitHud();
  }

  // Career actions
  setupCareer(payload) {
    this.career = createCareer(payload);
    this.emitHud();
  }
  upgradeSkill(skillKey) {
    if (upgradeCareerSkill(this.career, skillKey)) {
      audio.click();
      this.emitHud();
    }
  }
  playCareerMatch() {
    if (!this.career) return;
    const tier = getCareerTier(this.career);
    const pool = TEAMS.filter((t) => t.id !== this.career.teamId && t.group === 'int');
    const opp = pool[Math.floor(Math.random() * pool.length)] || TEAMS[1];
    this.setConfig({
      mode: 'career',
      userTeamId: this.career.teamId,
      oppTeamId: opp.id,
      overs: tier.overs,
      isTest: tier.id === 'legend',
      stadium: tier.stadium
    });
    this.openToss();
  }

  // Tournament actions
  startNewTournament(tourId, userTeamId, oversChoice) {
    this.tournament = createTournament(tourId, userTeamId, oversChoice);
    audio.click();
    this.emitHud();
  }
  playNextTournamentMatch() {
    const t = this.tournament;
    if (!t || t.champion) return;
    const fix = t.fixtures[t.currentIdx];
    if (!fix) return;
    this.setConfig({
      mode: 'tournament',
      userTeamId: fix.teamA,
      oppTeamId: fix.teamB,
      overs: t.overs,
      isTest: t.isTest,
      whites: t.whites,
      ballColor: t.ballColor,
      stadium: fix.stadium
    });
    this.openToss();
  }

  toggleSound() {
    this.save.sound = !this.save.sound;
    audio.setEnabled(this.save.sound);
    if (this.save.sound) audio.unlock();
    saveData(this.save);
    this.emitHud();
  }

  updateCareerSetting(patch) {
    if (!this.career) return;
    this.career = updateCareerPrefs(this.career, patch);
    this.applySceneTeams();
    this.emitHud();
  }
  updateSetting(patch) {
    Object.assign(this.save, patch);
    if (patch.camera) { this.config.camera = patch.camera; this.scene3d.cameraMode = patch.camera; }
    saveData(this.save);
    audio.click();
    this.emitHud();
  }
  toggleVoice() {
    this.save.voiceComm = !this.save.voiceComm;
    this.save.ttsV4Off = true;
    saveData(this.save);
    if (!this.save.voiceComm && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    audio.click();
    this.emitHud();
  }

  // DRS Review System (UltraEdge + Hawk-Eye 3D Ball Tracking!)
  requestDrs() {
    if (this.phase !== 'outcome' || !this.lastWicketInfo) return;
    const side = this.userBatting ? 'bat' : 'bowl';
    if (this.drsReviews[side] <= 0) return;
    this.drsReviews[side] -= 1;
    audio.drsBeep();
    this.commentary = 'Review taken! Going upstairs to the Third Umpire...';
    audio.speak('They have gone straight upstairs for DRS!', this.save.voiceComm);

    const wInfo = this.lastWicketInfo;
    const isBowled = wInfo.kind === 'BOWLED';
    // Realistic overturned odds: caught behind / close LBW ~42% overturned, clean bowled ~0%
    const overturned = !isBowled && Math.random() < 0.42;
    const pitching = Math.random() < 0.78 ? 'IN LINE' : 'OUTSIDE OFF';
    const impact = overturned ? 'OUTSIDE' : 'IN LINE';
    const wickets = overturned ? 'MISSING' : 'HITTING';
    const ultraEdge = wInfo.kind.includes('CAUGHT') ? !overturned : false;

    this.scene3d.showDrsVisual(
      { x: this.marker.x, z: Math.min(8.2, this.marker.z) },
      { x: this.marker.x * 0.65, y: 0.56, z: STRIKE_Z },
      { x: overturned ? 0.42 : 0.04, y: overturned ? 0.88 : 0.46, z: STRIKER_STUMP_Z },
      !overturned
    );

    this.drsModal = {
      pitching, impact, wickets, ultraEdge,
      verdict: overturned ? 'NOT OUT — OVERTURNED!' : 'OUT — ORIGINAL DECISION STANDS',
      overturned,
      pending: true
    };
    this.paused = true;
    this.emitHud();

    setTimeout(() => {
      if (!this.drsModal) return;
      this.drsModal.pending = false;
      audio.drsBeep();
      audio.speak(overturned ? 'Decision overturned! It is NOT OUT!' : 'Three reds! Original decision stands, OUT!', this.save.voiceComm);
      if (overturned && this.wickets > 0) {
        // Restore the batter & undo wicket!
        this.wickets -= 1;
        this.nextBatIdx = Math.max(2, this.nextBatIdx - 1);
        this.strikerIdx = wInfo.strikerIdx;
        if (this.batStats[wInfo.strikerIdx]) this.batStats[wInfo.strikerIdx].out = false;
        const bwl = this.bowlStats[this.currentBowlerIdx];
        if (bwl && bwl.w > 0) bwl.w -= 1;
        if (this.thisOver.length) this.thisOver[this.thisOver.length - 1] = '•';
        this.lastEvent = { badge: 'NOT OUT!', sub: 'DRS OVERTURNED', color: '#22c55e', dist: 0 };
        this.commentary = 'DRS Verdict: NOT OUT! Huge relief for the batting side!';
      }
      this.emitHud();
    }, 2200);
  }

  closeDrs() {
    this.drsModal = null;
    this.paused = false;
    this.scene3d.clearDrsVisual();
    this.emitHud();
  }

  // Compute live SAFE / TIGHT / DANGER call based on fielder distance & throw time!
  _computeRunSafety() {
    let minFielderDist = 99;
    this.scene3d.fielders.forEach((f) => {
      const d = Math.hypot(f.root.position.x - this.ballPos.x, f.root.position.z - this.ballPos.z);
      if (d < minFielderDist) minFielderDist = d;
    });
    const ballToStumps = Math.hypot(this.ballPos.x, this.ballPos.z - STRIKER_STUMP_Z);
    const estPickup = minFielderDist / 7.2;
    const estThrow = ballToStumps / 24.0;
    this.throwEta = Math.max(0.25, estPickup + estThrow + 0.35);
    const runDuration = 1.45;
    const margin = this.throwEta - runDuration;
    if (margin >= 0.95) this.runCall = 'SAFE';
    else if (margin >= 0.15) this.runCall = 'TIGHT';
    else this.runCall = 'DANGER';
  }

  // Triggered by [R] key or RUN button — takes EXACTLY ONE RUN per press!
  // Now works INSTANTLY right as the bat touches the ball (even on DEFEND)!
  requestRun() {
    if (!this.userBatting) return;
    if (this.phase === 'hit' && !this.manualRunActive) {
      this.manualRunActive = true;
      this.manualRunsTaken = 0;
      this.isRunningNow = true;
      this.runProgress = 0;
      this.runThrowStarted = false;
      this._computeRunSafety();
      this.phase = 'running';
      audio.dive();
      this.commentary = 'YES! Calling quick single immediately!';
      this.emitHud();
      return;
    }
    if (this.phase === 'running' && this.manualRunActive && !this.isRunningNow) {
      this.isRunningNow = true;
      this.runProgress = 0;
      audio.dive();
      this.commentary = this.runCall === 'DANGER'
        ? `RISKY! Pushing for run ${this.manualRunsTaken + 1} against the throw!`
        : `Calling YES for run ${this.manualRunsTaken + 1}!`;
      this.emitHud();
    }
  }

  playOverReplay(idx) {
    const item = this.overReplays[idx];
    if (!item || !item.frames?.length) return;
    this.paused = false;
    this.replayFrames = item.frames;
    this.phaseBeforeReplay = this.phase === 'replay' ? 'ready' : this.phase;
    this.phase = 'replay';
    this.replayIdx = 0;
    this.cutscene = null;
    this.scene3d.resetStumps();
    this.scene3d.clearTrail();
    audio.click();
    this.emitHud();
  }

  toggleHawkModal(open) {
    this.hawkModalOpen = open;
    this.emitHud();
  }

  skipCutscene() {
    this.cutscene = null;
    this.cutsceneTimer = 0;
    this.emitHud();
  }

  stopAndHoldCrease() {
    if (!this.manualRunActive) return;
    if (this.isRunningNow && this.runProgress < 0.72) {
      // Turn back / dive safely back to start crease
      this.isRunningNow = false;
      this.runProgress = 0;
    }
    this.manualRunActive = false;
    audio.dive();
    const r = this.manualRunsTaken;
    this.finishBall(r, r === 0 ? 'DOT' : String(r), r > 0 ? `SAFE AT CREASE • ${r} RUN${r > 1 ? 'S' : ''}` : 'NO RUN');
  }

  cycleCamera() {
    const order = ['batsman', 'pro', 'broadcast', 'stump', 'birdseye'];
    const next = order[(order.indexOf(this.config.camera) + 1) % order.length];
    this.setConfig({ camera: next });
    audio.click();
  }

  setPaused(p) { this.paused = p; this.emitHud(); }
  goMenu() {
    this.phase = 'menu';
    this.paused = false;
    this.lastEvent = null;
    this.adModal = null;
    this.scene3d.resetStumps();
    this.scene3d.clearTrail();
    this.emitHud();
  }

  openToss() {
    audio.unlock(); audio.click();
    this.phase = 'toss';
    this.tossResult = null;
    this.commentary = 'Call Heads or Tails for the toss!';
    this.emitHud();
  }

  flipToss(call) {
    audio.unlock(); audio.click();
    const landed = Math.random() < 0.5 ? 'heads' : 'tails';
    const won = call === landed;
    this.tossResult = { call, landed, won };
    if (!won) {
      const oppBats = Math.random() < 0.5;
      this.userBatting = !oppBats;
      this.commentary = `${this.oppTeam.name} won the toss and chose to ${oppBats ? 'BAT' : 'BOWL'} first.`;
    } else {
      this.commentary = 'You won the toss! Choose Bat or Bowl first.';
    }
    this.emitHud();
  }

  startMatch(userBatsFirst) {
    audio.unlock(); audio.click();
    this.innings = 1;
    this.maxInnings = this.config.isTest ? 4 : 2;
    this.target = null;
    this.innsSummary = [];
    this.careerReward = null;
    this.userMatchStats = { runs: 0, balls: 0, f4: 0, f6: 0, wickets: 0 };
    this.userBatting = userBatsFirst;
    this.drsReviews = { bat: this.config.isTest ? 2 : 1, bowl: this.config.isTest ? 2 : 1 };
    this.fieldPreset = this.config.isTest ? 'attacking' : 'powerplay';
    this.resetInningsData();
    this.applySceneTeams();
    this.prepareNextBall(true);
    this.commentary = `${this.batTeam.name} batting at ${this.stadiumObj.name}!`;
    this.emitHud();
  }

  startSecondInnings() {
    audio.unlock(); audio.click();
    this.innings += 1;
    this.userBatting = !this.userBatting;
    this.fieldPreset = this.config.isTest ? 'attacking' : 'powerplay';
    this.resetInningsData();
    this.applySceneTeams();
    this.prepareNextBall(true);
    const needText = this.target ? `Target: ${this.target} runs.` : 'Test Innings underway!';
    this.commentary = `Innings ${this.innings} ON! ${this.batTeam.name} batting — ${needText}`;
    this.emitHud();
  }

  // Test Match Declare Innings OR Quick Sim Over
  declareInnings() {
    if (!this.config.isTest || !this.userBatting) return;
    if (this.phase === 'innings_break' || this.phase === 'result') return;
    this.commentary = `${this.batTeam.name} DECLARED at ${this.runs}/${this.wickets}!`;
    this._finalizeInnings();
  }

  // Rewarded Ad hook for Skipping Bowling (plug-and-play for Google AdMob!)
  requestSkipBowlingAd(scope = 'innings') {
    if (this.userBatting) return;
    if (!['ready', 'meter'].includes(this.phase)) return;
    audio.unlock(); audio.click();

    // If a native AdMob bridge exists on Android APK, use it directly!
    if (window.Crease24Ads && typeof window.Crease24Ads.showRewarded === 'function') {
      window.Crease24Ads.showRewarded(() => this._performBowlingSkip(scope));
      return;
    }

    // Otherwise display clean 5-second Rewarded Sponsor Ad modal
    this.adModal = { scope, secondsLeft: 5, done: false };
    this.paused = true;
    this.emitHud();
    if (this._adInterval) clearInterval(this._adInterval);
    this._adInterval = setInterval(() => {
      if (!this.adModal) { clearInterval(this._adInterval); return; }
      this.adModal.secondsLeft -= 1;
      if (this.adModal.secondsLeft <= 0) {
        this.adModal.secondsLeft = 0;
        this.adModal.done = true;
        clearInterval(this._adInterval);
      }
      this.emitHud();
    }, 1000);
  }

  claimSkipAdReward() {
    if (!this.adModal || !this.adModal.done) return;
    const scope = this.adModal.scope;
    this.adModal = null;
    this.paused = false;
    this._performBowlingSkip(scope);
  }

  cancelSkipAd() {
    if (this._adInterval) clearInterval(this._adInterval);
    this.adModal = null;
    this.paused = false;
    this.emitHud();
  }

  _performBowlingSkip(scope) {
    const maxBalls = scope === 'over' ? Math.min(this.config.overs * 6, this.balls + (6 - (this.balls % 6))) : this.config.overs * 6;
    const res = simulateRemainingInnings({
      runsSoFar: this.runs,
      wicketsSoFar: this.wickets,
      ballsSoFar: this.balls,
      maxBalls,
      target: this.target,
      batTeam: this.batTeam,
      bowlTeam: this.bowlTeam,
      stadiumId: this.config.stadium,
      difficulty: this.config.bowlDiff,
      isTest: this.config.isTest
    });
    const wGain = res.wickets - this.wickets;
    this.userMatchStats.wickets += wGain;
    this.runs = res.runs;
    this.wickets = res.wickets;
    this.balls = res.balls;
    this.thisOver = res.lastOver;
    this.commentary = scope === 'over'
      ? `Over simulated! ${this.batTeam.short}: ${this.runs}/${this.wickets} (${Math.floor(this.balls / 6)}.${this.balls % 6})`
      : `Bowling innings skipped via Ad! ${this.batTeam.short} finished ${this.runs}/${this.wickets}.`;
    this.applySceneTeams();
    if (!this.checkInningsOrMatchEnd()) {
      this.prepareNextBall();
    }
  }

  // Sim 1 over when batting (useful in 20/50/Test matches!)
  simOneOver() {
    if (!['ready'].includes(this.phase)) return;
    const nextLimit = Math.min(this.config.overs * 6, this.balls + (6 - (this.balls % 6)));
    const res = simulateRemainingInnings({
      runsSoFar: this.runs,
      wicketsSoFar: this.wickets,
      ballsSoFar: this.balls,
      maxBalls: nextLimit,
      target: this.target,
      batTeam: this.batTeam,
      bowlTeam: this.bowlTeam,
      stadiumId: this.config.stadium,
      difficulty: this.userBatting ? this.config.batDiff : this.config.bowlDiff,
      isTest: this.config.isTest
    });
    if (this.userBatting) {
      this.userMatchStats.runs += (res.runs - this.runs);
      this.userMatchStats.balls += (res.balls - this.balls);
    } else {
      this.userMatchStats.wickets += (res.wickets - this.wickets);
    }
    this.runs = res.runs;
    this.wickets = res.wickets;
    this.balls = res.balls;
    this.thisOver = res.lastOver;
    this.commentary = `Simulated 1 over • ${this.batTeam.short} ${this.runs}/${this.wickets} (${Math.floor(this.balls / 6)}.${this.balls % 6})`;
    this.applySceneTeams();
    if (!this.checkInningsOrMatchEnd()) this.prepareNextBall();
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
    this.aiSwingPlan = null;
    this.meterRunning = false;
    this.meterVal = 0;

    this.scene3d.resetStumps();
    this.scene3d.clearTrail();
    if (this.config.mode === 'career' && this.career?.myPlayerOnly) {
      // Auto-skip deliveries when neither batting nor bowling as your Career Player!
      let guard = 0;
      while (guard < 42 && !this._isMyCareerTurn()) {
        guard += 1;
        const maxB = this.config.overs * 6;
        if (this.balls >= maxB || this.wickets >= 10) break;
        const res = simulateRemainingInnings({
          runsSoFar: this.runs, wicketsSoFar: this.wickets, ballsSoFar: this.balls,
          maxBalls: Math.min(maxB, this.balls + 1), target: this.target,
          batTeam: this.batTeam, bowlTeam: this.bowlTeam,
          stadiumId: this.config.stadium, difficulty: this.userBatting ? this.config.batDiff : this.config.bowlDiff,
          isTest: this.config.isTest
        });
        const wLost = res.wickets - this.wickets;
        this.runs = res.runs; this.wickets = res.wickets; this.balls = res.balls;
        if (wLost > 0 && this.wickets < 10) { this.strikerIdx = this.nextBatIdx; this.nextBatIdx += 1; }
        if (this.balls % 6 === 0) {
          const tmp = this.strikerIdx; this.strikerIdx = this.nonStrikerIdx; this.nonStrikerIdx = tmp;
          this.lastBowlerIdx = this.currentBowlerIdx;
          const bl = this.getBowlerList(this.bowlTeam);
          const nb = bl.find((b) => b.idx !== this.lastBowlerIdx) || bl[0];
          if (nb) this.currentBowlerIdx = nb.idx;
        }
        this.ensureStats();
        if (this.checkInningsOrMatchEnd()) return;
      }
    }

    const curStriker = this.batTeam.players[this.strikerIdx];
    const isLH = !!curStriker?.leftHanded;
    const stStyle = curStriker?.stance || 'orthodox';
    this.scene3d.striker.root.position.set(isLH ? 0.62 : -0.62, 0, STRIKER_STUMP_Z - 0.85);
    this.scene3d.striker.root.rotation.y = isLH ? -Math.PI * 0.62 : Math.PI * 0.62;
    this.scene3d.resetNonStrikerIdle();
    this.scene3d.bowler.root.position.set(0.85, 0, BOWLER_STUMP_Z - 7.4);
    this.scene3d.setFieldPositions(this.getActiveFieldPositions());
    this.scene3d.poseStriker('idle', 0, isLH, stStyle);
    this.scene3d.poseBowler(0, false);

    this.ballPos.set(RELEASE_X, RELEASE_Y, RELEASE_Z);
    this.scene3d.setBallPos(this.ballPos);

    if (!this.userBatting) {
      const curB = this.bowlTeam.players[this.currentBowlerIdx];
      const dList = DELIVERIES[curB?.type || 'fast'] || DELIVERIES.fast;
      this.deliveryIdx = Math.min(this.deliveryIdx, dList.length - 1);
      this.scene3d.setPitchMarker(this.marker.x, this.marker.z, true);
    } else {
      this.aiChooseDelivery();
      this.scene3d.setPitchMarker(this.marker.x, this.marker.z, true);
      this.aiNextBallTimer = 1.05;
    }

    this.ensureStats();
    this.applySceneTeams();
    this.emitHud();
  }

  _isMyCareerTurn() {
    if (this.config.mode !== 'career' || !this.career) return true;
    if (this.userBatting) return !!this.batTeam.players[this.strikerIdx]?.isCareer;
    return !!this.bowlTeam.players[this.currentBowlerIdx]?.isCareer;
  }

  aiChooseDelivery() {
    const bowler = this.bowlTeam.players[this.currentBowlerIdx] || { type: 'fast' };
    const list = DELIVERIES[bowler.type || 'fast'] || DELIVERIES.fast;
    const d = list[Math.floor(Math.random() * list.length)];
    this.activeDelivery = d;
    const diff = DIFFICULTY_CFG[this.config.batDiff] || DIFFICULTY_CFG.pro;
    const tx = THREE.MathUtils.clamp((Math.random() - 0.5) * 2 * diff.spreadX + 0.08, -0.82, 0.82);
    const tz = THREE.MathUtils.clamp((d.bounceZ ?? 5.0) + (Math.random() - 0.5) * 1.4, -0.5, 8.95);
    this.marker = { x: tx, z: tz };
    this.bowlAccuracy = diff.bowlScatter;
  }

  setShotDir(id) { this.shotDirId = id; audio.click(); this.emitHud(); }
  setDelivery(idx) {
    this.deliveryIdx = idx;
    const curB = this.bowlTeam.players[this.currentBowlerIdx];
    const list = DELIVERIES[curB?.type || 'fast'] || DELIVERIES.fast;
    const d = list[idx] || list[0];
    this.marker.z = THREE.MathUtils.clamp(d.bounceZ ?? 5.0, -0.5, 9.0);
    this.scene3d.setPitchMarker(this.marker.x, this.marker.z, true);
    audio.click();
    this.emitHud();
  }
  setFieldPreset(key) {
    this.fieldPreset = key;
    this.customFieldPositions = null;
    this.scene3d.setFieldPositions(FIELD_PRESETS[key].positions);
    audio.click();
    this.emitHud();
  }
  setCustomFieldPositions(positions) {
    this.customFieldPositions = positions.map(([x, z]) => [x, z]);
    this.fieldPreset = 'custom';
    this.scene3d.setFieldPositions(this.customFieldPositions);
    audio.click();
    this.emitHud();
  }
  toggleFieldEditor(open) {
    this.fieldEditorOpen = open;
    this.paused = open;
    this.emitHud();
  }
  nudgeMarker(dx, dz) {
    if (this.userBatting) return;
    this.marker.x = THREE.MathUtils.clamp(this.marker.x + dx, -1.25, 1.25);
    this.marker.z = THREE.MathUtils.clamp(this.marker.z + dz, -0.5, 9.1);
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
      const dist = Math.abs(this.meterVal - 0.82);
      this.bowlAccuracy = THREE.MathUtils.clamp(1 - dist * 1.4, 0.25, 1);
      audio.click();
      this.startRunup();
    }
  }

  triggerShot(typeKey) {
    if (!this.userBatting || (this.phase !== 'ball' && this.phase !== 'runup')) return;
    if (this.hitActive || this.pendingShotType) return;
    audio.unlock();
    const spec = SHOT_TYPES[typeKey] || SHOT_TYPES.ground;
    this.pendingShotType = spec;
    this.swingAnim = spec.anim;
    this.swingProgress = 0.01;
    if (this.phase === 'ball') this.resolveBatterSwing(spec);
    else this.timingGrade = 'EARLY';
  }

  startRunup() {
    this.phase = 'runup';
    this.runupP = 0;
    this.replayFrames = [];
    const isLH = !!this.batTeam.players[this.strikerIdx]?.leftHanded;
    this.scene3d.poseStriker('backlift', 0, isLH);
    this.lastEvent = null;
    this.emitHud();
  }

  releaseBall() {
    this.phase = 'ball';
    this.bounced = false;
    this.hitActive = false;
    this.hitBounced = false;
    const d = this.activeDelivery || DELIVERIES.fast[0];
    const stad = this.stadiumObj;

    const scatter = (1 - this.bowlAccuracy) * 0.9;
    const tx = THREE.MathUtils.clamp(this.marker.x + (Math.random() - 0.5) * scatter, -1.5, 1.5);
    const tz = THREE.MathUtils.clamp(this.marker.z + (Math.random() - 0.5) * scatter * 1.6, -0.5, 9.05);

    const paceBonus = (this.bowlAccuracy - 0.7) * 8 + (stad.paceMod - 1) * 18;
    const effKmh = d.speed + paceBonus;
    this.lastSpeedKmh = effKmh.toFixed(1);
    const isSpin = d.speed < 108;
    const vz = isSpin ? 13.8 + (effKmh - 80) * 0.14 : 18.4 + (effKmh - 110) * 0.145;

    const totalDist = STRIKE_Z - RELEASE_Z;
    const bounceDist = Math.max(2.5, tz - RELEASE_Z);
    const tBounce = bounceDist / vz;
    const tTotal = totalDist / vz;

    const swingAccel = d.swing * 0.62 * (this.config.ballColor === 'red' ? 1.25 : 1.0);
    const xDrift = 0.5 * swingAccel * tBounce * tBounce;
    const vx = (tx - RELEASE_X - xDrift) / tBounce;
    const vy = (BALL_R - RELEASE_Y + 0.5 * GRAVITY * tBounce * tBounce) / tBounce;

    this.ballPos.set(RELEASE_X, RELEASE_Y, RELEASE_Z);
    this.ballVel.set(vx, vy, vz);
    this.ballSwingAccel = swingAccel;
    this.releaseMs = performance.now();
    this.arrivalMs = this.releaseMs + tTotal * 1000;
    this.bowlerFollowT = 0.55; // Brief realistic follow-through, then STOP into idle!
    this.scene3d.poseBowler(1.0, false); // Stop looping sprint immediately after release!
    this.currentBallTrailColor = isSpin ? '#38bdf8' : effKmh > 142 ? '#fb7185' : '#f8fafc';
    this.scene3d.setBallPos(this.ballPos);

    if (!this.userBatting) {
      // Realistic India vs Zimbabwe cricket balance!
      // Good line/length/yorkers win dots & wickets; loose balls get punished for real 4s & 6s!
      const bDiff = DIFFICULTY_CFG[this.config.bowlDiff] || DIFFICULTY_CFG.pro;
      const skill = ((this.batTeam.players[this.strikerIdx]?.bat || 78) / 100) * bDiff.aiSkill;
      const isBadBall = Math.abs(tx) > 0.65 || tz < 2.6 || this.bowlAccuracy < 0.55;
      const goodBallBonus = (!isBadBall && this.bowlAccuracy > 0.78 ? 85 : 0) + (this.activeDelivery?.id === 'yorker' && this.bowlAccuracy > 0.72 ? 60 : 0);
      const timingJitter = isBadBall ? 130 : (1 - skill) * 260 + goodBallBonus;
      const missRoll = !isBadBall && Math.random() < (bDiff.aiMissBonus + (this.bowlAccuracy > 0.84 ? 0.08 : 0));
      this.aiSwingPlan = {
        timeMs: this.arrivalMs + (missRoll ? 265 : (Math.random() - 0.5) * timingJitter),
        shotKey: this.chooseAiShot(tz, tx, bDiff, isBadBall),
        dirAngle: tx > 0.1 ? [25, 48, 82, 0][Math.floor(Math.random() * 4)] : [-25, -48, -82, 0][Math.floor(Math.random() * 4)]
      };
    }
    this.emitHud();
  }

  chooseAiShot(tz, tx = 0, bDiff = DIFFICULTY_CFG.pro, isBadBall = false) {
    if (this.config.isTest) return Math.random() < 0.52 ? 'defend' : Math.random() < 0.86 ? 'ground' : 'loft';
    const r = Math.random();
    const loftP = (bDiff.aiLoftChance ?? 0.16) + (isBadBall ? 0.24 : 0);
    // Punish loose/short/wide deliveries with crisp drives & lofts!
    if (isBadBall && r < loftP) return 'loft';
    if (isBadBall && r < 0.92) return 'ground';
    // Good accurate yorker -> mostly defended
    if (tz > 7.8 && this.bowlAccuracy > 0.75 && r < 0.42) return 'defend';
    if (r < 0.20) return 'defend';
    if (r < 0.20 + loftP) return 'loft';
    if (r < 0.92) return 'ground';
    return 'special';
  }

  resolveBatterSwing(spec, overrideDirAngle = null, forcedErrMs = null) {
    const now = performance.now();
    const errMs = forcedErrMs !== null ? forcedErrMs : now - this.arrivalMs;
    const absErr = Math.abs(errMs);
    const diff = DIFFICULTY_CFG[this.config.batDiff] || DIFFICULTY_CFG.pro;
    const batRating = (this.batTeam.players[this.strikerIdx]?.bat || 85) / 100;

    const effWindow = spec.windowMs * (this.userBatting ? diff.windowScale : 1.0);
    const effSweet = spec.sweetMs * (this.userBatting ? diff.windowScale : 1.0);

    if (absErr > effWindow * 1.48) {
      this.timingGrade = errMs < 0 ? 'TOO EARLY' : 'TOO LATE';
      this.swingProgress = 0.01;
      this.emitHud();
      return;
    }

    let grade = 'MISTIMED';
    let quality = 0.38;
    if (absErr <= effSweet) { grade = 'PERFECT!'; quality = 1.0; }
    else if (absErr <= effWindow * 0.72) { grade = 'GOOD'; quality = 0.8; }
    else { grade = errMs < 0 ? 'EARLY' : 'LATE'; quality = 0.55; }

    this.lastTimingMs = Math.round(errMs);
    this.timingGrade = `${grade} (${this.lastTimingMs > 0 ? '+' : ''}${this.lastTimingMs}ms)`;
    this.hitActive = true;
    this.hitBounced = false;
    this.phase = 'hit';

    const dirSpec = SHOT_DIRS.find((d) => d.id === this.shotDirId) || SHOT_DIRS[0];
    let deg = overrideDirAngle !== null ? overrideDirAngle : dirSpec.angle;
    if (grade === 'EARLY') deg -= 16;
    if (grade === 'LATE') deg += 18;
    if (grade === 'MISTIMED') deg += (Math.random() - 0.5) * 38;
    this.lastShotAngle = deg;

    const aiPow = (DIFFICULTY_CFG[this.config.bowlDiff] || DIFFICULTY_CFG.pro).aiPower || 0.92;
    const powerScale = (0.76 + batRating * 0.32) * spec.power * (0.48 + quality * 0.62) * (this.userBatting ? 1.0 : aiPow);
    let speed = 34.5 * powerScale;
    let elevDeg = THREE.MathUtils.lerp(spec.elevMin, spec.elevMax, 0.35 + quality * 0.55);

    // Balanced edge/skier chance for AI lofted shots when mistimed
    if (!this.userBatting && (spec.id === 'loft' || spec.id === 'special') && quality < 0.68 && Math.random() < 0.45) {
      speed *= 0.62; elevDeg = 46 + Math.random() * 14;
    }

    if ((spec.id === 'loft' || spec.id === 'special') && quality < 0.6) {
      speed *= 0.62; elevDeg = 46 + Math.random() * 12;
    }
    if (grade === 'MISTIMED' && Math.random() < 0.32) {
      deg = 128 + (Math.random() - 0.5) * 40;
      speed = 13 + Math.random() * 8;
      elevDeg = 22 + Math.random() * 14;
    }

    const rFinal = THREE.MathUtils.degToRad(deg);
    const eRad = THREE.MathUtils.degToRad(elevDeg);
    const hSpeed = speed * Math.cos(eRad);
    this.ballVel.set(Math.sin(rFinal) * hSpeed, speed * Math.sin(eRad), -Math.cos(rFinal) * hSpeed);
    this.currentBallTrailColor =
      spec.id === 'loft' || spec.id === 'special'
        ? quality >= 0.78 ? '#facc15' : '#38bdf8'
        : quality >= 0.78 ? '#a3e635' : '#ffffff';

    audio.batHit(quality);
    if (quality >= 0.8 && (spec.id === 'loft' || spec.id === 'special')) this.scene3d.camShake = 0.24;
    this.scene3d.setPitchMarker(0, 0, false);

    // IMMEDIATELY enable instant running control (even on DEFEND!) while ball is moving!
    if (this.userBatting && this.save.runMode === 'manual') {
      this._computeRunSafety();
      this.manualRunHint = true;
    }
    this.emitHud();
  }

  recordReplayFrame() {
    this.replayFrames.push({
      bx: this.ballPos.x, by: this.ballPos.y, bz: this.ballPos.z,
      sAnim: this.swingAnim, sProg: this.swingProgress,
      bowlerZ: this.scene3d.bowler.root.position.z,
      runP: this.runupP, broken: this.scene3d.stumpBroken,
      trail: this.currentBallTrailColor,
      lh: !!this.batTeam.players[this.strikerIdx]?.leftHanded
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
    this.outcomeTimer = outcomeType === 'W' || runs >= 4 ? 2.45 : 1.7;

    const bat = this.batStats[this.strikerIdx];
    const bwl = this.bowlStats[this.currentBowlerIdx];
    const legal = outcomeType !== 'WD' && outcomeType !== 'NB';

    if (legal) {
      this.balls += 1;
      if (bat) bat.b += 1;
      if (bwl) bwl.oBalls += 1;
      if (this.userBatting) this.userMatchStats.balls += 1;
    }

    this.runs += runs;
    if (bwl) bwl.r += runs;
    if (bat && outcomeType !== 'WD') bat.r += runs;
    if (this.userBatting && outcomeType !== 'WD') this.userMatchStats.runs += runs;

    const hitDist = this.hitActive ? Math.round(Math.hypot(this.ballPos.x, this.ballPos.z - STRIKE_Z)) : 0;
    this.manualRunHint = false;
    if (this.hitActive && legal) {
      this.wagonShots.push({ angle: this.lastShotAngle, dist: Math.max(8, hitDist), runs });
    }
    // Track Hawk-Eye Pitch Map & Beehive data for every delivery!
    this.hawkBalls.push({
      bx: this.marker.x, bz: this.marker.z,
      hy: Math.max(0.25, Math.min(1.3, this.ballPos.y || 0.55)),
      runs, out: outcomeType, speed: this.lastSpeedKmh || '-'
    });
    if (this.hawkBalls.length > 30) this.hawkBalls.shift();

    // Update Partnership counter!
    if (legal) {
      this.partnership.balls += 1;
      if (outcomeType !== 'W') {
        this.partnership.runs += runs;
        const curName = this.batTeam.players[this.strikerIdx]?.name || '-';
        if (curName === this.partnership.p1Name) this.partnership.p1Runs += runs;
        else this.partnership.p2Runs += runs;
      }
    }

    let label = runs === 0 ? 'DOT' : `${runs} RUN${runs > 1 ? 'S' : ''}`;
    let color = '#e2e8f0';
    let pill = outcomeType === 'WD' ? 'Wd' : outcomeType === 'NB' ? 'Nb' : runs === 0 ? '•' : String(runs);

    if (outcomeType === 'W') {
      this.lastWicketInfo = { kind: subText || 'OUT', strikerIdx: this.strikerIdx };
      this.wickets += 1;
      if (bat) bat.out = true;
      if (bwl) bwl.w += 1;
      if (!this.userBatting) this.userMatchStats.wickets += 1;
      label = subText === 'BOWLED' ? 'BOWLED!' : subText === 'RUN OUT!' ? 'RUN OUT!' : 'WICKET!';
      color = '#ef4444'; pill = 'W';
      this.scene3d.setUmpireSignal('out', 2.4);
      this.scene3d.spawnCrowdFlashes(32);
      this.scene3d.celebrateBowler();
      this.cutscene = 'crowd'; this.cutsceneTimer = 1.65;
      audio.stumps(); audio.crowdCheer(0.9); audio.stinger('wicket'); audio.playRealClip('wicket');
      this.commentary = pick(COMMENTARY.wicket);
      audio.speak(this.commentary, this.save.voiceComm);
    } else if (runs === 6) {
      this.lastWicketInfo = null;
      if (bat) bat.f6 += 1;
      if (this.userBatting) { this.save.sixes += 1; this.userMatchStats.f6 += 1; }
      label = 'SIX!'; color = '#facc15';
      this.scene3d.setUmpireSignal('six', 2.4);
      this.scene3d.spawnCrowdFlashes(42);
      this.cutscene = 'crowd'; this.cutsceneTimer = 1.75;
      audio.crowdCheer(1.0); audio.stinger('six'); audio.playRealClip('six');
      this.scene3d.spawnFireworks(new THREE.Vector3(this.ballPos.x * 0.5, 16, this.ballPos.z * 0.5), 48);
      this.commentary = pick(COMMENTARY.six);
      audio.speak(this.commentary, this.save.voiceComm);
    } else if (runs === 4) {
      this.lastWicketInfo = null;
      if (bat) bat.f4 += 1;
      if (this.userBatting) { this.save.fours += 1; this.userMatchStats.f4 += 1; }
      label = 'FOUR!'; color = '#a3e635';
      this.scene3d.setUmpireSignal('four', 2.2);
      this.scene3d.spawnCrowdFlashes(24);
      this.cutscene = 'crowd'; this.cutsceneTimer = 1.4;
      audio.crowdCheer(0.75); audio.stinger('four'); audio.playRealClip('four');
      this.commentary = pick(COMMENTARY.four);
      audio.speak(this.commentary, this.save.voiceComm);
    } else if (outcomeType === 'WD') {
      this.lastWicketInfo = null;
      label = 'WIDE +1'; color = '#fb923c';
      this.scene3d.setUmpireSignal('wide', 2.0);
      this.commentary = pick(COMMENTARY.wide);
      audio.speak(this.commentary, this.save.voiceComm);
    } else if (runs > 0) {
      this.lastWicketInfo = null;
      this.commentary = pick(COMMENTARY.run);
      audio.crowdCheer(0.28);
    } else {
      this.lastWicketInfo = null;
      this.commentary = pick(COMMENTARY.dot);
    }

    this.lastEvent = {
      badge: label,
      sub: subText || (runs === 6 ? `${hitDist}m MAXIMUM` : runs === 4 ? `${hitDist}m BOUNDARY` : this.timingGrade || ''),
      color,
      dist: hitDist
    };

    this.thisOver.push(pill);

    // Archive this delivery into Last Over 3D Slow-Mo Replays!
    if (this.replayFrames.length > 12) {
      this.overReplays.unshift({
        ballNum: `${Math.floor(Math.max(0, this.balls - (legal ? 1 : 0)) / 6)}.${(Math.max(0, this.balls - (legal ? 1 : 0)) % 6) + 1}`,
        label,
        speed: this.lastSpeedKmh || '-',
        color,
        frames: [...this.replayFrames]
      });
      if (this.overReplays.length > 6) this.overReplays.pop();
    }

    this.scene3d.updateJumbotron(
      `${this.batTeam.short} ${this.runs}/${this.wickets}`,
      label,
      this.lastEvent.sub || `${Math.floor(this.balls / 6)}.${this.balls % 6} OVS`
    );

    if (legal && runs % 2 === 1 && outcomeType !== 'W') {
      const tmp = this.strikerIdx; this.strikerIdx = this.nonStrikerIdx; this.nonStrikerIdx = tmp;
    }
    if (outcomeType === 'W' && this.wickets < 10) {
      this.strikerIdx = this.nextBatIdx; this.nextBatIdx += 1;
      this.ensureStats();
      this.partnership = {
        runs: 0, balls: 0,
        p1Name: this.batTeam.players[this.strikerIdx]?.name || '-', p1Runs: 0,
        p2Name: this.batTeam.players[this.nonStrikerIdx]?.name || '-', p2Runs: 0
      };
    }
    if (legal && this.balls % 6 === 0) {
      // Brief Commentary Box panoramic broadcast shot between overs!
      this.cutscene = 'commbox'; this.cutsceneTimer = 1.85;
      const tmp = this.strikerIdx; this.strikerIdx = this.nonStrikerIdx; this.nonStrikerIdx = tmp;
      this.lastBowlerIdx = this.currentBowlerIdx;
      const bowlers = this.getBowlerList(this.bowlTeam);
      const nextB = bowlers.find((b) => b.idx !== this.lastBowlerIdx) || bowlers[0];
      if (nextB) this.currentBowlerIdx = nextB.idx;
      this.thisOver = [];
      if (!this.customFieldPositions && !this.config.isTest && this.balls >= Math.floor(this.config.overs * 0.25) * 6 && this.fieldPreset === 'powerplay') {
        this.fieldPreset = 'balanced';
      }
      if (!this.customFieldPositions && !this.config.isTest && this.balls >= Math.max(6, (this.config.overs - 2) * 6)) {
        this.fieldPreset = 'death';
      }
      this.ensureStats();
    }

    saveData(this.save);
    this.emitHud();
  }

  _finalizeInnings() {
    this.innsSummary.push({
      team: this.batTeam,
      runs: this.runs,
      wickets: this.wickets,
      balls: this.balls,
      batStats: Object.values(this.batStats),
      wagonShots: [...this.wagonShots]
    });
    if (this.userBatting && this.runs > this.save.highScore) this.save.highScore = this.runs;

    if (this.innings < this.maxInnings) {
      if (this.maxInnings === 2) {
        this.target = this.runs + 1;
      } else if (this.innings === 3) {
        // Test Match 4th-innings target = (A1+A2) - B1 + 1
        const aTotal = this.innsSummary[0].runs + this.innsSummary[2].runs;
        const bFirst = this.innsSummary[1].runs;
        this.target = Math.max(1, aTotal - bFirst + 1);
      }
      this.phase = 'innings_break';
      this.commentary = `Innings ${this.innings} complete! ${this.batTeam.name}: ${this.runs}/${this.wickets}.`;
      this.emitHud();
    } else {
      // Match Over!
      this.phase = 'result';
      this.save.matches += 1;
      let tARuns = 0, tBRuns = 0, tBId = '', tAId = '';
      tAId = this.innsSummary[0].team.id;
      tBId = this.innsSummary[1].team.id;
      this.innsSummary.forEach((inn) => {
        if (inn.team.id === tAId) tARuns += inn.runs;
        else tBRuns += inn.runs;
      });

      let winnerId = null;
      let msg = 'MATCH TIED!';
      if (tARuns > tBRuns) {
        winnerId = tAId;
        msg = `${this.innsSummary[0].team.name} won by ${tARuns - tBRuns} runs!`;
      } else if (tBRuns > tARuns) {
        winnerId = tBId;
        const lastInn = this.innsSummary[this.innsSummary.length - 1];
        msg = `${this.innsSummary[1].team.name} won by ${Math.max(1, 10 - lastInn.wickets)} wickets!`;
      }
      const won = winnerId === this.config.userTeamId;
      if (won) {
        this.save.wins += 1;
        audio.stinger('win');
        this.scene3d.spawnFireworks(new THREE.Vector3(0, 18, -32), 64);
      }
      this.matchResult = { msg, won, winnerId };

      if (this.config.mode === 'career' && this.career) {
        this.careerReward = applyCareerMatchResult(this.career, {
          ...this.userMatchStats,
          won
        });
      }
      if (this.config.mode === 'tournament' && this.tournament && winnerId) {
        this.tournament = recordTournamentResult(this.tournament, winnerId, msg);
      }

      this.commentary = msg;
      saveData(this.save);
      this.emitHud();
    }
  }

  checkInningsOrMatchEnd() {
    const maxBalls = this.config.overs * 6;
    const chased = this.innings === this.maxInnings && this.target !== null && this.runs >= this.target;
    const allOut = this.wickets >= 10;
    const oversDone = this.balls >= maxBalls;
    if (chased || allOut || oversDone) {
      this._finalizeInnings();
      return true;
    }
    return false;
  }

  loop(now) {
    const dt = Math.min(0.04, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    if (!this.paused) this.update(dt, now);

    if (this.cutscene && this.cutsceneTimer > 0) {
      this.cutsceneTimer -= dt;
      if (this.cutsceneTimer <= 0) this.cutscene = null;
    }
    const isHitCam = this.phase === 'hit' || (this.phase === 'outcome' && this.hitActive);
    const camMode = (this.phase === 'menu' || this.phase === 'toss')
      ? 'orbit'
      : this.cutscene
        ? this.cutscene
        : !this.userBatting && ['ready', 'meter', 'runup'].includes(this.phase)
          ? 'bowling'
          : this.config.camera;
    this.scene3d.updateCamera(dt, camMode, (isHitCam && !this.cutscene) || this.phase === 'replay' ? this.ballPos : null, this.phase === 'ball' || this.phase === 'hit', isHitCam && !this.cutscene, this.phase === 'replay');
    this.scene3d.stepEffects(dt);
    this.scene3d.render();

    this.hudTick += dt;
    if (this.hudTick >= 0.05 && ['ball', 'meter', 'hit', 'running'].includes(this.phase)) {
      this.hudTick = 0;
      this.emitHud();
    }
    requestAnimationFrame((t) => this.loop(t));
  }

  update(dt, now) {
    const isLH = !!this.batTeam.players[this.strikerIdx]?.leftHanded;
    if (this.phase === 'menu' || this.phase === 'toss') {
      this.scene3d.poseStriker('idle', 0, false);
      return;
    }
    if (this.phase === 'meter' && this.meterRunning) {
      this.meterVal += this.meterDir * dt * 1.48;
      if (this.meterVal >= 1) { this.meterVal = 1; this.meterDir = -1; }
      if (this.meterVal <= 0) { this.meterVal = 0; this.meterDir = 1; }
    }
    if (this.phase === 'ready' && this.userBatting) {
      this.aiNextBallTimer -= dt;
      this.scene3d.poseStriker('idle', 0, isLH);
      if (this.aiNextBallTimer <= 0) this.startRunup();
    }
    if (this.phase === 'runup') {
      this.runupP += dt * 1.15;
      const bz = THREE.MathUtils.lerp(BOWLER_STUMP_Z - 7.4, RELEASE_Z, Math.min(1, this.runupP));
      this.scene3d.bowler.root.position.z = bz;
      this.scene3d.poseBowler(Math.min(1, this.runupP), true);
      this.ballPos.set(this.scene3d.bowler.root.position.x - 0.28, 1.45 + Math.sin(this.runupP * Math.PI) * 0.6, bz + 0.1);
      this.scene3d.setBallPos(this.ballPos);
      this.recordReplayFrame();
      if (this.runupP >= 1) this.releaseBall();
    }
    if (this.phase === 'ball') {
      // Bowler gentle follow-through settle into calm idle standing!
      if (this.bowlerFollowT > 0) {
        this.bowlerFollowT -= dt;
        if (this.bowlerFollowT <= 0) this.scene3d.poseBowler(0, false);
      }
      const totalMs = Math.max(100, this.arrivalMs - this.releaseMs);
      this.timingRatio = THREE.MathUtils.clamp((now - this.releaseMs) / totalMs, 0, 1.15);
      if (!this.bounced) this.ballVel.x += this.ballSwingAccel * dt;
      this.ballVel.y -= GRAVITY * dt;
      this.ballPos.addScaledVector(this.ballVel, dt);

      if (!this.bounced && this.ballPos.y <= BALL_R) {
        this.ballPos.y = BALL_R; this.bounced = true;
        const d = this.activeDelivery || DELIVERIES.fast[0];
        this.ballVel.y = Math.abs(this.ballVel.y) * d.bounce * this.stadiumObj.bounceMod;
        this.ballVel.x += d.spin * 0.92 * this.stadiumObj.spinMod;
        audio.pitchBounce();
      }
      if (this.swingProgress > 0) {
        this.swingProgress = Math.min(1, this.swingProgress + dt * 3.8);
        this.scene3d.poseStriker(this.swingAnim, this.swingProgress, isLH);
      }
      if (!this.userBatting && this.aiSwingPlan && now >= this.aiSwingPlan.timeMs) {
        const plan = this.aiSwingPlan; this.aiSwingPlan = null;
        this.swingAnim = SHOT_TYPES[plan.shotKey].anim; this.swingProgress = 0.01;
        this.resolveBatterSwing(SHOT_TYPES[plan.shotKey], plan.dirAngle, now - this.arrivalMs);
      }
      this.scene3d.setBallPos(this.ballPos);
      this.scene3d.pushTrail(this.ballPos, this.currentBallTrailColor);
      this.recordReplayFrame();

      if (this.phase === 'ball' && this.ballPos.z >= STRIKER_STUMP_Z) {
        if (Math.abs(this.ballPos.x) < 0.24 && this.ballPos.y < 0.78) {
          this.scene3d.breakStumps(this.ballVel, 'striker');
          this.finishBall(0, 'W', 'BOWLED');
        } else if (this.ballPos.z >= STRIKER_STUMP_Z + 2.8) {
          if (Math.abs(this.ballPos.x) > 1.05) this.finishBall(1, 'WD', 'WIDE BALL');
          else this.finishBall(0, 'DOT', this.swingProgress > 0 ? 'PLAYED & MISSED' : 'DOT BALL');
        }
      }
    }
    if (this.phase === 'hit') {
      // Never leave bowler or non-striker stuck sprinting after bat connects!
      this.scene3d.poseBowler(0, false);
      if (this.swingProgress > 0 && this.swingProgress < 1) {
        this.swingProgress = Math.min(1, this.swingProgress + dt * 3.1);
        this.scene3d.poseStriker(this.swingAnim, this.swingProgress, isLH);
      }
      this.ballVel.y -= GRAVITY * dt;
      this.ballVel.x *= Math.pow(0.92, dt); this.ballVel.z *= Math.pow(0.92, dt);
      this.ballPos.addScaledVector(this.ballVel, dt);
      if (this.ballPos.y <= BALL_R) {
        this.ballPos.y = BALL_R; this.hitBounced = true;
        this.ballVel.y = Math.abs(this.ballVel.y) * 0.42;
        this.ballVel.x *= 0.8; this.ballVel.z *= 0.8;
      }
      if (this.ballPos.y < 0.14) {
        this.ballVel.x *= Math.pow(0.28, dt); this.ballVel.z *= Math.pow(0.28, dt);
      }
      let caughtBy = null, stoppedByFielder = false;
      const distFromOrigin = Math.hypot(this.ballPos.x, this.ballPos.z);
      this.scene3d.fielders.forEach((f) => {
        const d = Math.hypot(f.root.position.x - this.ballPos.x, f.root.position.z - this.ballPos.z);
        if (d < 22) {
          const dir = new THREE.Vector3(this.ballPos.x - f.root.position.x, 0, this.ballPos.z - f.root.position.z).normalize();
          f.root.position.addScaledVector(dir, 7.2 * dt);
          f.root.lookAt(this.ballPos.x, 0, this.ballPos.z);
          if (f.realModel && f.diveTimer <= 0) playRealAnim(f, 'sprint', true, 1.15);
          if (!this.hitBounced && this.ballPos.y > 0.2 && this.ballPos.y < 2.25 && d < 1.55 && distFromOrigin > 8) {
            if (d > 1.0) { this.scene3d.triggerFielderDive(f, this.ballPos.x >= f.root.position.x ? 1 : -1); audio.dive(); }
            caughtBy = 'CAUGHT!';
          } else if (this.hitBounced && d < 1.38 && this.ballPos.y < 1.3 && Math.hypot(this.ballVel.x, this.ballVel.z) < 22) {
            if (d > 0.95) { this.scene3d.triggerFielderDive(f, this.ballPos.x >= f.root.position.x ? 1 : -1); audio.dive(); }
            stoppedByFielder = true;
          }
        }
      });
      const kd = Math.hypot(this.scene3d.keeper.root.position.x - this.ballPos.x, this.scene3d.keeper.root.position.z - this.ballPos.z);
      if (!this.hitBounced && this.ballPos.z > STRIKER_STUMP_Z + 1.0 && kd < 1.55 && this.ballPos.y < 2.0) caughtBy = 'CAUGHT BEHIND!';
      this.scene3d.setBallPos(this.ballPos);
      this.scene3d.pushTrail(this.ballPos, this.currentBallTrailColor);
      this.recordReplayFrame();

      if (caughtBy) this.finishBall(0, 'W', caughtBy);
      else if (distFromOrigin >= this.stadiumObj.boundaryR) {
        if (!this.hitBounced) this.finishBall(6, '6', `${Math.round(distFromOrigin)}m SIX!`);
        else this.finishBall(4, '4', `${Math.round(distFromOrigin)}m FOUR!`);
      } else if (stoppedByFielder || (this.hitBounced && Math.hypot(this.ballVel.x, this.ballVel.z) < 1.85)) {
        const estRuns = distFromOrigin > 44 ? 3 : distFromOrigin > 26 ? 2 : distFromOrigin > 9.5 ? 1 : 0;
        if (this.userBatting && this.save.runMode === 'manual' && distFromOrigin > 7 && !this.manualRunActive) {
          this.manualRunActive = true;
          this.manualRunsTaken = 0;
          this.isRunningNow = false;
          this.runProgress = 0;
          this.runThrowStarted = false;
          this._computeRunSafety();
          this.phase = 'running';
          this.commentary = this.runCall === 'SAFE'
            ? 'Gap found! Press [R] to take Run 1 — SAFE!'
            : this.runCall === 'TIGHT'
              ? 'Tight fielding! Press [R] for a quick single or STOP.'
              : 'Ball right at fielder — DANGEROUS to run!';
          this.emitHud();
        } else {
          this.finishBall(estRuns, estRuns === 0 ? 'DOT' : String(estRuns), estRuns > 0 ? `FIELDED • ${estRuns} RUN${estRuns > 1 ? 'S' : ''}` : 'NO RUN');
        }
      }
    }
    if (this.phase === 'running' && this.manualRunActive) {
      // Fielder throw countdown runs live in background
      this.throwEta = Math.max(0, this.throwEta - dt);
      if (this.isRunningNow) {
        // Sprint visibly across the 22-yard pitch!
        this.runProgress += dt * 0.78;
        this.scene3d.updateRunners(Math.min(1, this.runProgress), this.manualRunsTaken, true, isLH);

        // Animate throw ball flying back to stumps when throwEta hits 0.55
        if (this.throwEta <= 0.55 && this.runProgress < 0.96) {
          const targetZ = this.manualRunsTaken % 2 === 0 ? BOWLER_STUMP_Z : STRIKER_STUMP_Z;
          this.ballPos.lerp(new THREE.Vector3(0, 0.6, targetZ), Math.min(1, dt * 8.5));
          this.scene3d.setBallPos(this.ballPos);
          this.scene3d.pushTrail(this.ballPos, '#ef4444');
        }

        // Check RUN OUT if throw arrives before batter reaches crease!
        if (this.throwEta <= 0.05 && this.runProgress < 0.92) {
          this.manualRunActive = false;
          this.isRunningNow = false;
          this.scene3d.breakStumps(new THREE.Vector3(0, 1, 14), this.manualRunsTaken % 2 === 0 ? 'bowler' : 'striker');
          this.finishBall(this.manualRunsTaken, 'W', 'RUN OUT!');
          return;
        }

        // Completed EXACTLY 1 run! Pause at crease and show live SAFE / TIGHT / DANGER for next run!
        if (this.runProgress >= 1.0) {
          this.manualRunsTaken += 1;
          this.isRunningNow = false;
          this.runProgress = 0;
          this.scene3d.updateRunners(0, this.manualRunsTaken, false, isLH);
          // Re-evaluate live safety for the NEXT run (each run gets tighter!)
          this.throwEta = Math.max(0.4, 2.2 - this.manualRunsTaken * 0.72 + Math.random() * 0.45);
          this.runCall = this.throwEta >= 1.65 ? 'SAFE' : this.throwEta >= 0.95 ? 'TIGHT' : 'DANGER';
          this.commentary = `Run ${this.manualRunsTaken} complete! ${this.runCall === 'SAFE' ? 'Press [R] for another!' : this.runCall === 'TIGHT' ? 'Tight for next — [R] or STOP!' : 'DANGEROUS — STOP to stay safe!'}`;
          this.emitHud();
        }
      } else {
        // Holding at crease; auto-finish once fielder collects/returns ball to keeper
        this.scene3d.updateRunners(0, this.manualRunsTaken, false, isLH);
        if (this.throwEta <= 0) {
          const r = this.manualRunsTaken;
          this.manualRunActive = false;
          this.finishBall(r, r === 0 ? 'DOT' : String(r), r > 0 ? `${r} RUN${r > 1 ? 'S' : ''} TAKEN` : 'NO RUN');
        }
      }
    }
    if (this.phase === 'outcome') {
      this.scene3d.resetAllFieldersIdle();
      this.outcomeTimer -= dt;
      if (this.outcomeTimer <= 0 && !this.checkInningsOrMatchEnd()) this.prepareNextBall();
    }
    if (this.phase === 'replay') {
      this.replayIdx += dt * 28;
      const idx = Math.floor(this.replayIdx);
      if (idx >= this.replayFrames.length) { this.phase = this.phaseBeforeReplay; this.emitHud(); return; }
      const f = this.replayFrames[idx];
      this.ballPos.set(f.bx, f.by, f.bz);
      this.scene3d.setBallPos(this.ballPos);
      this.scene3d.pushTrail(this.ballPos, f.trail);
      this.scene3d.poseStriker(f.sAnim, f.sProg, f.lh);
      this.scene3d.bowler.root.position.z = f.bowlerZ;
      this.scene3d.poseBowler(f.runP, f.runP > 0 && f.runP < 1);
      if (f.broken && !this.scene3d.stumpBroken) this.scene3d.breakStumps(new THREE.Vector3(0, 1, 14), 'striker');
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
    const dirObj = SHOT_DIRS.find((d) => d.id === this.shotDirId) || SHOT_DIRS[0];

    this.onHud({
      phase: this.phase, paused: this.paused, innings: this.innings, maxInnings: this.maxInnings,
      userBatting: this.userBatting, config: { ...this.config }, save: { ...this.save },
      career: this.career, careerTier: getCareerTier(this.career), careerReward: this.careerReward,
      tournament: this.tournament, stadium: this.stadiumObj, adModal: this.adModal,
      drsModal: this.drsModal, drsReviews: { ...this.drsReviews },
      canDrs: this.phase === 'outcome' && !!this.lastWicketInfo && (this.userBatting ? this.drsReviews.bat > 0 : this.drsReviews.bowl > 0),
      manualRunActive: this.manualRunActive, manualRunHint: !!this.manualRunHint && this.phase === 'hit', manualRunsTaken: this.manualRunsTaken,
      isRunningNow: this.isRunningNow, runProgress: this.runProgress, runCall: this.runCall, throwEta: this.throwEta,
      overReplays: this.overReplays.map((r, i) => ({ idx: i, ballNum: r.ballNum, label: r.label, speed: r.speed, color: r.color })),
      hawkBalls: this.hawkBalls, hawkModalOpen: this.hawkModalOpen,
      partnership: { ...this.partnership }, cutscene: this.cutscene,
      batTeam: bt, bowlTeam: bw, runs: this.runs, wickets: this.wickets, balls: this.balls,
      maxBalls, target: this.target, need: this.target ? Math.max(0, this.target - this.runs) : null,
      ballsLeft, rr, rrr, thisOver: [...this.thisOver],
      striker, nonStriker, bowler: bowlerStat,
      bowlersList: this.getBowlerList(bw), currentBowlerIdx: this.currentBowlerIdx, lastBowlerIdx: this.lastBowlerIdx,
      deliveries: DELIVERIES[bowlerObj?.type || 'fast'] || DELIVERIES.fast, deliveryIdx: this.deliveryIdx,
      fieldPreset: this.fieldPreset, fieldPositions: this.getActiveFieldPositions(),
      fieldEditorOpen: this.fieldEditorOpen,
      shotDirId: this.shotDirId, aimAngle: dirObj.angle,
      timingRatio: this.timingRatio, timingGrade: this.timingGrade, meterVal: this.meterVal,
      lastEvent: this.lastEvent, lastSpeedKmh: this.lastSpeedKmh, commentary: this.commentary,
      tossResult: this.tossResult, innsSummary: this.innsSummary, matchResult: this.matchResult,
      canReplay: this.replayFrames.length > 15 && this.phase === 'outcome'
    });
  }
}
