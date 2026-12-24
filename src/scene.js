import * as THREE from 'three';
import { LIGHTING } from './data.js';

export const BOUNDARY_R = 64;
export const PITCH_HALF_LEN = 10.06; // 20.12m = 22 yards
export const STRIKER_STUMP_Z = PITCH_HALF_LEN;
export const BOWLER_STUMP_Z = -PITCH_HALF_LEN;

function makeGrassTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Alternating mowed stripes
  const stripes = 18;
  const sw = c.width / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#1f7a38' : '#268942';
    ctx.fillRect(i * sw, 0, sw + 1, c.height);
  }
  // Cross subtle mowing sheen
  for (let j = 0; j < stripes; j++) {
    ctx.fillStyle = j % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.025)';
    ctx.fillRect(0, j * sw, c.width, sw);
  }
  // Micro grass grain
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * c.width;
    const y = Math.random() * c.height;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(210,255,180,0.08)' : 'rgba(10,45,20,0.1)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makePitchTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Warm rolled clay pitch
  const grad = ctx.createLinearGradient(0, 0, c.width, 0);
  grad.addColorStop(0, '#c29f6d');
  grad.addColorStop(0.2, '#d6b785');
  grad.addColorStop(0.5, '#dfc393');
  grad.addColorStop(0.8, '#d6b785');
  grad.addColorStop(1, '#c29f6d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  // Grain & subtle dry grass flecks
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * c.width;
    const y = Math.random() * c.height;
    const r = Math.random();
    ctx.fillStyle = r < 0.2 ? 'rgba(70,110,45,0.22)' : r < 0.6 ? 'rgba(130,96,52,0.16)' : 'rgba(255,244,214,0.16)';
    ctx.fillRect(x, y, 2 + Math.random() * 2, 2 + Math.random() * 4);
  }

  // Footmark scuff patches near both ends
  const scuff = (yPos) => {
    const g = ctx.createRadialGradient(128, yPos, 8, 128, yPos, 66);
    g.addColorStop(0, 'rgba(110,80,45,0.38)');
    g.addColorStop(1, 'rgba(110,80,45,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, yPos - 70, 256, 140);
  };
  scuff(160);
  scuff(864);

  // Crisp white crease markings
  ctx.fillStyle = '#f8fafc';
  const drawEnd = (stumpY, dir) => {
    const popY = stumpY + dir * 60;
    // Bowling crease
    ctx.fillRect(36, stumpY - 3, 184, 6);
    // Popping crease (extended)
    ctx.fillRect(10, popY - 4, 236, 8);
    // Return creases
    ctx.fillRect(36, Math.min(stumpY, popY), 7, Math.abs(popY - stumpY) + 34 * (dir > 0 ? 1 : 0));
    ctx.fillRect(213, Math.min(stumpY, popY), 7, Math.abs(popY - stumpY) + 34 * (dir > 0 ? 1 : 0));
    if (dir < 0) {
      ctx.fillRect(36, popY - 34, 7, 34);
      ctx.fillRect(213, popY - 34, 7, 34);
    }
  };
  drawEnd(46, 1);
  drawEnd(978, -1);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeCrowdTexture(baseColor) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, c.width, c.height);

  // Tier steps
  for (let row = 0; row < 24; row++) {
    const y = row * (c.height / 24);
    ctx.fillStyle = row % 2 === 0 ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(0, y, c.width, 3);
    // Spectators
    const palette = ['#f8fafc', '#3b82f6', '#ef4444', '#facc15', '#22c55e', '#f97316', '#38bdf8', '#c084fc'];
    for (let x = 0; x < c.width; x += 6) {
      if (Math.random() > 0.14) {
        ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
        ctx.globalAlpha = 0.65 + Math.random() * 0.35;
        ctx.fillRect(x + Math.random() * 2, y + 3, 4, 6);
      }
    }
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(8, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBannerTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 64;
  const ctx = c.getContext('2d');
  const blocks = [
    { bg: '#0f172a', fg: '#a3e635', text: 'CREASE 24' },
    { bg: '#1d4ed8', fg: '#ffffff', text: 'LIVE CHAMPIONSHIP' },
    { bg: '#dc2626', fg: '#fef08a', text: 'HIT IT BIG  •  MAX 6' },
    { bg: '#047857', fg: '#ecfccb', text: 'SUPER OVER ARENA' }
  ];
  const bw = c.width / blocks.length;
  blocks.forEach((b, i) => {
    ctx.fillStyle = b.bg;
    ctx.fillRect(i * bw, 0, bw, c.height);
    ctx.fillStyle = b.fg;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.text, i * bw + bw / 2, 34);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSkyTexture(topHex, bottomHex) {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, topHex);
  g.addColorStop(0.62, bottomHex);
  g.addColorStop(1, bottomHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(0,0,0,0.62)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// Create an articulated 3D cricketer rig
function createPlayerRig(opts = {}) {
  const { isBatter = false, isKeeper = false, jersey = '#1d4ed8', accent = '#f97316', helmet = '#1e3a8a', pants = '#1e40af', pads = '#f1f5f9' } = opts;

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const skinMat = new THREE.MeshStandardMaterial({ color: '#d49a6a', roughness: 0.65 });
  const jerseyMat = new THREE.MeshStandardMaterial({ color: jersey, roughness: 0.55 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.45 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pants, roughness: 0.62 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: helmet, roughness: 0.35, metalness: 0.2 });
  const padMat = new THREE.MeshStandardMaterial({ color: pads, roughness: 0.55 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 });

  // Ground shadow blob
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 1.15),
    new THREE.MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  // Legs
  const makeLeg = (xOff) => {
    const leg = new THREE.Group();
    leg.position.set(xOff, 0.92, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.48, 8), pantsMat);
    thigh.position.y = -0.24;
    leg.add(thigh);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.44, 8), isBatter || isKeeper ? padMat : pantsMat);
    shin.position.y = -0.68;
    leg.add(shin);
    if (isBatter || isKeeper) {
      const padFront = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.52, 0.09), padMat);
      padFront.position.set(0, -0.6, 0.075);
      leg.add(padFront);
    }
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, 0.26), shoeMat);
    shoe.position.set(0, -0.88, 0.055);
    leg.add(shoe);
    return leg;
  };
  const legL = makeLeg(-0.15);
  const legR = makeLeg(0.15);
  body.add(legL, legR);

  // Torso
  const torso = new THREE.Group();
  torso.position.set(0, 1.24, 0);
  body.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.26), jerseyMat);
  chest.castShadow = true;
  torso.add(chest);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.275), accentMat);
  stripe.position.y = 0.08;
  torso.add(stripe);

  // Head
  const head = new THREE.Group();
  head.position.set(0, 0.52, 0);
  torso.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.175, 12, 12), skinMat);
  head.add(skull);

  if (isBatter) {
    const helm = new THREE.Mesh(
      new THREE.SphereGeometry(0.198, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.64),
      helmetMat
    );
    helm.rotation.x = -0.18;
    head.add(helm);
    const peak = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.16), helmetMat);
    peak.position.set(0, 0.04, 0.19);
    head.add(peak);
    const grille = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.12, 0.04),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.7, roughness: 0.3, wireframe: true })
    );
    grille.position.set(0, -0.05, 0.2);
    head.add(grille);
  } else {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.188, 10, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      helmetMat
    );
    head.add(cap);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.14), helmetMat);
    brim.position.set(0, 0.06, 0.17);
    head.add(brim);
  }

  // Arms
  const makeArm = (xOff) => {
    const arm = new THREE.Group();
    arm.position.set(xOff, 0.24, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.072, 0.28, 8), jerseyMat);
    sleeve.position.y = -0.14;
    arm.add(sleeve);
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.055, 0.3, 8), skinMat);
    fore.position.y = -0.4;
    arm.add(fore);
    const glove = new THREE.Mesh(
      new THREE.SphereGeometry(isBatter || isKeeper ? 0.095 : 0.064, 8, 8),
      isBatter || isKeeper ? padMat : skinMat
    );
    glove.position.y = -0.56;
    arm.add(glove);
    return arm;
  };
  const armL = makeArm(-0.31);
  const armR = makeArm(0.31);
  torso.add(armL, armR);

  // Cricket bat for batters
  let batPivot = null;
  if (isBatter) {
    batPivot = new THREE.Group();
    batPivot.position.set(0.04, -0.52, 0.06);
    armR.add(batPivot);

    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.32, 8),
      new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.7 })
    );
    handle.position.y = -0.14;
    batPivot.add(handle);

    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.115, 0.62, 0.045),
      new THREE.MeshStandardMaterial({ color: '#f3d299', roughness: 0.5 })
    );
    blade.position.y = -0.58;
    blade.castShadow = true;
    batPivot.add(blade);

    const sticker = new THREE.Mesh(
      new THREE.BoxGeometry(0.092, 0.24, 0.048),
      new THREE.MeshStandardMaterial({ color: '#a3e635', roughness: 0.4 })
    );
    sticker.position.y = -0.52;
    batPivot.add(sticker);
  }

  return {
    root,
    body,
    torso,
    head,
    legL,
    legR,
    armL,
    armR,
    batPivot,
    mats: { jerseyMat, accentMat, helmetMat, pantsMat, padMat }
  };
}

function updatePlayerColors(rig, team) {
  rig.mats.jerseyMat.color.set(team.jersey);
  rig.mats.accentMat.color.set(team.accent);
  rig.mats.helmetMat.color.set(team.helmet);
  rig.mats.pantsMat.color.set(team.pants);
  rig.mats.padMat.color.set(team.pads);
}

export class CricketScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 420);
    this.cameraMode = 'batsman'; // 'batsman' | 'broadcast' | 'pro'
    this.camTarget = new THREE.Vector3(0, 1.4, -4);
    this.camPosGoal = new THREE.Vector3(0.45, 2.55, 16.5);
    this.camShake = 0;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.time = 0;
    this.trailPoints = [];
    this.particles = [];
    this.stumpBroken = false;
    this.stumpBodies = [];

    this._buildLights();
    this._buildStadium();
    this._buildPitchAndStumps();
    this._buildBallAndMarker();
    this._buildPlayers();
    this.setLighting('night');

    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  _buildLights() {
    this.hemiLight = new THREE.HemisphereLight('#c4e0ff', '#1e4620', 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#fff8e7', 0.85);
    this.sunLight.position.set(28, 46, 22);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 140;
    const d = 32;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.scene.add(this.sunLight);

    this.floodLights = [];
    const corners = [
      [56, 44, 56],
      [-56, 44, 56],
      [56, 44, -56],
      [-56, 44, -56]
    ];
    corners.forEach(([x, y, z]) => {
      const fl = new THREE.PointLight('#fff6de', 1.4, 190, 0.75);
      fl.position.set(x, y, z);
      this.scene.add(fl);
      this.floodLights.push(fl);
    });
  }

  _buildStadium() {
    // Outfield disk
    const outfield = new THREE.Mesh(
      new THREE.CircleGeometry(BOUNDARY_R + 10, 80),
      new THREE.MeshStandardMaterial({ map: makeGrassTexture(), roughness: 0.92 })
    );
    outfield.rotation.x = -Math.PI / 2;
    outfield.receiveShadow = true;
    this.scene.add(outfield);

    // Inner 30-yard dashed circle
    const ringPts = [];
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(a) * 27.5, 0.03, Math.sin(a) * 27.5));
    }
    const circleLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(ringPts),
      new THREE.LineDashedMaterial({ color: '#ffffff', dashSize: 1.6, gapSize: 1.2, transparent: true, opacity: 0.72 })
    );
    circleLine.computeLineDistances();
    this.scene.add(circleLine);

    // Crisp boundary rope (white + neon glow trim)
    const rope = new THREE.Mesh(
      new THREE.TorusGeometry(BOUNDARY_R, 0.24, 10, 96),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', emissive: '#a3e635', emissiveIntensity: 0.22, roughness: 0.4 })
    );
    rope.rotation.x = Math.PI / 2;
    rope.position.y = 0.22;
    this.scene.add(rope);

    // Advertising perimeter LED boards
    this.bannerTex = makeBannerTexture();
    const adWall = new THREE.Mesh(
      new THREE.CylinderGeometry(BOUNDARY_R + 4.8, BOUNDARY_R + 4.8, 1.5, 72, 1, true),
      new THREE.MeshStandardMaterial({ map: this.bannerTex, side: THREE.BackSide, emissive: '#1e293b', emissiveIntensity: 0.45 })
    );
    adWall.position.y = 0.75;
    this.scene.add(adWall);

    // Stadium crowd bowl
    this.crowdMat = new THREE.MeshStandardMaterial({
      map: makeCrowdTexture('#1b2d4c'),
      side: THREE.BackSide,
      roughness: 0.9
    });
    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(BOUNDARY_R + 28, BOUNDARY_R + 6.5, 22, 64, 1, true),
      this.crowdMat
    );
    bowl.position.y = 11.4;
    this.scene.add(bowl);

    // Canopy roof ring
    const roof = new THREE.Mesh(
      new THREE.RingGeometry(BOUNDARY_R + 10, BOUNDARY_R + 30, 64),
      new THREE.MeshStandardMaterial({ color: '#0f172a', side: THREE.DoubleSide, roughness: 0.55, metalness: 0.35 })
    );
    roof.rotation.x = Math.PI / 2;
    roof.position.y = 22.8;
    this.scene.add(roof);

    // Fascia neon ring along roof edge
    const fascia = new THREE.Mesh(
      new THREE.TorusGeometry(BOUNDARY_R + 10.2, 0.32, 8, 64),
      new THREE.MeshBasicMaterial({ color: '#38bdf8' })
    );
    fascia.rotation.x = Math.PI / 2;
    fascia.position.y = 22.5;
    this.scene.add(fascia);

    // 4 Floodlight towers
    this.floodBulbs = [];
    const towerMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.6, roughness: 0.4 });
    [
      [58, 58],
      [-58, 58],
      [58, -58],
      [-58, -58]
    ].forEach(([tx, tz]) => {
      const grp = new THREE.Group();
      grp.position.set(tx, 0, tz);
      grp.lookAt(0, 0, 0);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.5, 42, 8), towerMat);
      pole.position.y = 21;
      grp.add(pole);

      const head = new THREE.Mesh(new THREE.BoxGeometry(11, 5.2, 1.2), towerMat);
      head.position.set(0, 42, 0.6);
      grp.add(head);

      const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff8db' });
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 4.1), bulbMat);
      panel.position.set(0, 42, 1.25);
      grp.add(panel);
      this.floodBulbs.push(bulbMat);

      this.scene.add(grp);
    });

    // White sightscreen behind bowler (-Z) & striker (+Z)
    const screenMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.6 });
    const ss1 = new THREE.Mesh(new THREE.BoxGeometry(16, 6.2, 0.6), screenMat);
    ss1.position.set(0, 3.1, -(BOUNDARY_R + 3.2));
    this.scene.add(ss1);

    const ss2 = new THREE.Mesh(new THREE.BoxGeometry(16, 6.2, 0.6), screenMat);
    ss2.position.set(0, 3.1, BOUNDARY_R + 3.2);
    this.scene.add(ss2);

    // Digital Jumbotron above bowler sightscreen
    this.jumboCanvas = document.createElement('canvas');
    this.jumboCanvas.width = 512;
    this.jumboCanvas.height = 192;
    this.jumboTex = new THREE.CanvasTexture(this.jumboCanvas);
    this.jumboTex.colorSpace = THREE.SRGBColorSpace;
    const jumbo = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 9),
      new THREE.MeshBasicMaterial({ map: this.jumboTex })
    );
    jumbo.position.set(0, 14.5, -(BOUNDARY_R + 12));
    this.scene.add(jumbo);
    this.updateJumbotron('CREASE 24', 'READY TO PLAY', 'LIVE STADIUM');
  }

  updateJumbotron(line1, line2, line3 = '') {
    const ctx = this.jumboCanvas.getContext('2d');
    ctx.fillStyle = '#071225';
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = '#a3e635';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 180);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText(line1, 256, 52);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 58px system-ui, sans-serif';
    ctx.fillText(line2, 256, 120);

    ctx.fillStyle = '#a3e635';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText(line3, 256, 162);

    this.jumboTex.needsUpdate = true;
  }

  _buildPitchAndStumps() {
    this.pitchMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 22.8),
      new THREE.MeshStandardMaterial({ map: makePitchTexture(), roughness: 0.92 })
    );
    this.pitchMesh.rotation.x = -Math.PI / 2;
    this.pitchMesh.position.y = 0.02;
    this.pitchMesh.receiveShadow = true;
    this.scene.add(this.pitchMesh);

    const woodMat = new THREE.MeshStandardMaterial({ color: '#f3d8a3', roughness: 0.45 });
    const makeWicketSet = (zPos) => {
      const grp = new THREE.Group();
      const parts = [];
      [-0.114, 0, 0.114].forEach((x) => {
        const s = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.021, 0.72, 8), woodMat);
        s.position.set(x, 0.36, zPos);
        s.castShadow = true;
        s.userData.homePos = s.position.clone();
        grp.add(s);
        parts.push(s);
      });
      [-0.057, 0.057].forEach((x) => {
        const bail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.105, 6), new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ef4444', emissiveIntensity: 0.35 }));
        bail.rotation.z = Math.PI / 2;
        bail.position.set(x, 0.73, zPos);
        bail.userData.homePos = bail.position.clone();
        grp.add(bail);
        parts.push(bail);
      });
      this.scene.add(grp);
      return parts;
    };

    this.strikerStumps = makeWicketSet(STRIKER_STUMP_Z);
    this.bowlerStumps = makeWicketSet(BOWLER_STUMP_Z);
  }

  _buildBallAndMarker() {
    // Cricket ball with white seam ring
    this.ball = new THREE.Group();
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.072, 16, 16),
      new THREE.MeshStandardMaterial({ color: '#d62828', roughness: 0.28, metalness: 0.12 })
    );
    sphere.castShadow = true;
    const seam = new THREE.Mesh(
      new THREE.TorusGeometry(0.073, 0.008, 6, 20),
      new THREE.MeshBasicMaterial({ color: '#fff7ed' })
    );
    this.ball.add(sphere, seam);
    this.ball.position.set(0, 1.8, -8.5);
    this.scene.add(this.ball);

    // Ball ground shadow for crisp depth perception
    this.ballShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.45, 0.45),
      new THREE.MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, depthWrite: false })
    );
    this.ballShadow.rotation.x = -Math.PI / 2;
    this.ballShadow.position.y = 0.03;
    this.scene.add(this.ballShadow);

    // Glowing ball trail line
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(26 * 3), 3));
    this.trailMat = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.65 });
    this.trailLine = new THREE.Line(trailGeo, this.trailMat);
    this.scene.add(this.trailLine);

    // Pitch bounce target marker (RC24 / DC24 style)
    this.pitchMarker = new THREE.Group();
    const outer = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.46, 28),
      new THREE.MeshBasicMaterial({ color: '#a3e635', side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
    );
    outer.rotation.x = -Math.PI / 2;
    const inner = new THREE.Mesh(
      new THREE.CircleGeometry(0.14, 18),
      new THREE.MeshBasicMaterial({ color: '#a3e635', side: THREE.DoubleSide, transparent: true, opacity: 0.6 })
    );
    inner.rotation.x = -Math.PI / 2;
    this.pitchMarker.add(outer, inner);
    this.pitchMarker.position.set(0.25, 0.045, 5.2);
    this.pitchMarkerOuter = outer;
    this.pitchMarkerInner = inner;
    this.scene.add(this.pitchMarker);
  }

  _buildPlayers() {
    this.striker = createPlayerRig({ isBatter: true });
    this.striker.root.position.set(-0.62, 0, STRIKER_STUMP_Z - 0.85);
    this.striker.root.rotation.y = Math.PI * 0.62; // Side-on stance facing -Z bowler
    this.scene.add(this.striker.root);

    this.nonStriker = createPlayerRig({ isBatter: true });
    this.nonStriker.root.position.set(-0.95, 0, BOWLER_STUMP_Z + 1.0);
    this.nonStriker.root.rotation.y = 0;
    this.scene.add(this.nonStriker.root);

    this.bowler = createPlayerRig({});
    this.bowler.root.position.set(0.85, 0, BOWLER_STUMP_Z - 7.5);
    this.bowler.root.rotation.y = 0;
    this.scene.add(this.bowler.root);

    this.keeper = createPlayerRig({ isKeeper: true });
    this.keeper.root.position.set(0.18, 0, STRIKER_STUMP_Z + 4.4);
    this.keeper.root.rotation.y = Math.PI;
    this.scene.add(this.keeper.root);

    this.fielders = [];
    for (let i = 0; i < 9; i++) {
      const f = createPlayerRig({});
      f.root.userData.home = new THREE.Vector3(20, 0, -20);
      this.scene.add(f.root);
      this.fielders.push(f);
    }

    // Simple umpire behind bowler stumps
    this.umpire = createPlayerRig({ jersey: '#f1f5f9', accent: '#1e293b', helmet: '#f8fafc', pants: '#0f172a', pads: '#f8fafc' });
    this.umpire.root.position.set(0, 0, BOWLER_STUMP_Z - 2.3);
    this.umpire.root.rotation.y = 0;
    this.scene.add(this.umpire.root);
  }

  applyTeamColors(batTeam, bowlTeam) {
    updatePlayerColors(this.striker, batTeam);
    updatePlayerColors(this.nonStriker, batTeam);
    updatePlayerColors(this.bowler, bowlTeam);
    updatePlayerColors(this.keeper, bowlTeam);
    this.fielders.forEach((f) => updatePlayerColors(f, bowlTeam));
  }

  setFieldPositions(positions) {
    this.fielders.forEach((f, idx) => {
      const [x, z] = positions[idx] || [18, -18];
      f.root.position.set(x, 0, z);
      f.root.userData.home.set(x, 0, z);
      f.root.lookAt(0, 0, STRIKER_STUMP_Z - 1);
    });
  }

  setLighting(key) {
    const p = LIGHTING[key] || LIGHTING.night;
    this.scene.background = makeSkyTexture(p.skyTop, p.skyBottom);
    this.scene.fog = new THREE.Fog(p.fog, 115, 290);
    this.hemiLight.intensity = p.ambient;
    this.sunLight.color.set(p.sunColor);
    this.sunLight.intensity = p.sunInt;
    this.floodLights.forEach((fl) => {
      fl.color.set(p.floodColor);
      fl.intensity = p.floodInt;
    });
    this.floodBulbs.forEach((b) => b.color.set(p.floodOn ? '#fff8db' : '#94a3b8'));
    this.crowdMat.map = makeCrowdTexture(p.crowdBase);
    this.crowdMat.needsUpdate = true;
  }

  setPitchMarker(x, z, visible = true) {
    this.pitchMarker.visible = visible;
    this.pitchMarker.position.set(x, 0.045, z);
    // Color by length: red = short/bouncer, yellow = good, green = full/yorker
    let color = '#a3e635';
    if (z < 2.2) color = '#ef4444';
    else if (z < 6.4) color = '#facc15';
    this.pitchMarkerOuter.material.color.set(color);
    this.pitchMarkerInner.material.color.set(color);
  }

  raycastPitch(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObject(this.pitchMesh);
    if (!hits.length) return null;
    const pt = hits[0].point;
    return {
      x: THREE.MathUtils.clamp(pt.x, -1.4, 1.4),
      z: THREE.MathUtils.clamp(pt.z, -2.5, 9.2)
    };
  }

  resetStumps() {
    this.stumpBroken = false;
    this.stumpBodies = [];
    [...this.strikerStumps, ...this.bowlerStumps].forEach((p, idx) => {
      p.position.copy(p.userData.homePos);
      p.rotation.set(0, 0, idx >= 3 ? Math.PI / 2 : 0);
    });
  }

  breakStumps(ballVel, target = 'striker') {
    if (this.stumpBroken) return;
    this.stumpBroken = true;
    const set = target === 'striker' ? this.strikerStumps : this.bowlerStumps;
    this.stumpBodies = set.map((part, i) => ({
      mesh: part,
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 4.5 + ballVel.x * 0.25,
        3.2 + (i >= 3 ? 2.4 : Math.random() * 1.6),
        (ballVel.z >= 0 ? 1 : -1) * (4.5 + Math.random() * 4)
      ),
      rot: new THREE.Vector3((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 14)
    }));
    this.camShake = Math.max(this.camShake, 0.35);
  }

  spawnFireworks(origin = new THREE.Vector3(0, 14, -40), count = 42) {
    const colors = [0xa3e635, 0xfacc15, 0x38bdf8, 0xf97316, 0xf43f5e];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 6, 6),
        new THREE.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true })
      );
      m.position.copy(origin);
      const v = new THREE.Vector3(
        (Math.random() - 0.5) * 24,
        Math.random() * 16 + 4,
        (Math.random() - 0.5) * 24
      );
      this.scene.add(m);
      this.particles.push({ mesh: m, vel: v, life: 1.5 + Math.random() * 0.8 });
    }
  }

  pushTrail(pos, colorHex = '#ffffff') {
    this.trailPoints.push(pos.clone());
    if (this.trailPoints.length > 26) this.trailPoints.shift();
    this.trailMat.color.set(colorHex);
    const attr = this.trailLine.geometry.attributes.position;
    for (let i = 0; i < 26; i++) {
      const pt = this.trailPoints[Math.min(i, this.trailPoints.length - 1)] || pos;
      attr.setXYZ(i, pt.x, pt.y, pt.z);
    }
    attr.needsUpdate = true;
  }

  clearTrail() {
    this.trailPoints = [];
    const attr = this.trailLine.geometry.attributes.position;
    for (let i = 0; i < 26; i++) attr.setXYZ(i, 0, -5, 0);
    attr.needsUpdate = true;
  }

  setBallPos(pos) {
    this.ball.position.copy(pos);
    this.ball.rotation.x += 0.35;
    this.ball.rotation.z += 0.14;
    this.ballShadow.position.set(pos.x, 0.035, pos.z);
    const s = THREE.MathUtils.clamp(1.2 - pos.y * 0.05, 0.38, 1.25);
    this.ballShadow.scale.set(s, s, 1);
  }

  // Smooth batting animation pose (swingP: 0..1)
  poseStriker(animType = 'idle', p = 0) {
    const { torso, armL, armR, batPivot, legL, legR } = this.striker;
    if (animType === 'idle') {
      const tap = Math.sin(this.time * 5.2) * 0.06;
      torso.rotation.set(0.18, 0.05, 0);
      armL.rotation.set(-0.62, 0.18, 0.25);
      armR.rotation.set(-0.68 + tap, -0.15, -0.18);
      batPivot.rotation.set(0.55 + tap, 0.1, 0);
      legL.rotation.set(0.05, 0, -0.06);
      legR.rotation.set(-0.08, 0, 0.06);
      return;
    }
    if (animType === 'backlift') {
      torso.rotation.set(0.22, 0.22, 0);
      armL.rotation.set(-1.15, 0.3, 0.28);
      armR.rotation.set(-1.35, -0.1, -0.25);
      batPivot.rotation.set(1.15, 0.2, 0);
      return;
    }
    if (animType === 'run') {
      const s = Math.sin(this.time * 15);
      legL.rotation.set(s * 0.65, 0, 0);
      legR.rotation.set(-s * 0.65, 0, 0);
      armL.rotation.set(-s * 0.5, 0, 0.15);
      armR.rotation.set(s * 0.5, 0, -0.15);
      torso.rotation.set(0.28, 0, 0);
      batPivot.rotation.set(0.4, 0, 0);
      return;
    }

    const e = Math.sin(Math.min(p, 1) * Math.PI * 0.9);
    if (animType === 'defend') {
      torso.rotation.set(0.32, -0.12 * e, 0);
      armR.rotation.set(-0.9 - e * 0.4, 0.1, -0.1);
      armL.rotation.set(-0.85 - e * 0.3, 0.2, 0.12);
      batPivot.rotation.set(0.25 - e * 0.45, 0, 0);
    } else if (animType === 'drive') {
      torso.rotation.set(0.25 - e * 0.1, -0.45 * e, 0);
      armR.rotation.set(-1.55 * e - 0.35, -0.2, -0.2);
      armL.rotation.set(-1.35 * e - 0.3, 0.22, 0.2);
      batPivot.rotation.set(0.8 - e * 1.4, 0, 0);
    } else if (animType === 'loft') {
      torso.rotation.set(-0.18 * e + 0.18, -0.75 * e, 0);
      armR.rotation.set(-2.35 * e - 0.2, -0.25, -0.3);
      armL.rotation.set(-2.15 * e - 0.2, 0.3, 0.2);
      batPivot.rotation.set(0.9 - e * 1.6, 0.25, 0);
    } else if (animType === 'helicopter') {
      torso.rotation.set(0.08, -1.25 * e, 0.1 * e);
      armR.rotation.set(-1.85 * e - 0.4, -0.55 * e, -0.45);
      armL.rotation.set(-1.65 * e - 0.4, 0.35, 0.25);
      batPivot.rotation.set(0.7, 0.65 * e, -1.1 * e);
    }
  }

  poseBowler(runPhase = 0, bowling = false) {
    const { legL, legR, armL, armR, torso } = this.bowler;
    if (!bowling) {
      legL.rotation.set(0, 0, 0);
      legR.rotation.set(0, 0, 0);
      armL.rotation.set(0.15, 0, 0.15);
      armR.rotation.set(0.15, 0, -0.15);
      torso.rotation.set(0.05, 0, 0);
      return;
    }
    const s = Math.sin(this.time * 16);
    legL.rotation.set(s * 0.72, 0, 0);
    legR.rotation.set(-s * 0.72, 0, 0);
    torso.rotation.set(0.24, 0, 0);
    if (runPhase > 0.75) {
      // Windmill delivery arm action
      const ap = (runPhase - 0.75) / 0.25;
      armR.rotation.set(-ap * Math.PI * 1.85, 0, -0.12);
      armL.rotation.set(-0.9 + ap * 0.7, 0, 0.28);
    } else {
      armL.rotation.set(-s * 0.55, 0, 0.15);
      armR.rotation.set(s * 0.55, 0, -0.15);
    }
  }

  updateCamera(dt, mode, focusPos = null, ballInFlight = false, isHit = false, isReplay = false) {
    if (isReplay && focusPos) {
      const a = this.time * 0.9;
      this.camPosGoal.set(
        focusPos.x + Math.sin(a) * 14,
        Math.max(4.2, focusPos.y + 5.5),
        focusPos.z + Math.cos(a) * 14
      );
      this.camTarget.copy(focusPos);
    } else if (isHit && focusPos) {
      const dist = Math.hypot(focusPos.x, focusPos.z);
      const lift = THREE.MathUtils.clamp(focusPos.y * 0.55 + dist * 0.14, 4.5, 22);
      this.camPosGoal.set(focusPos.x * 0.35 + 1.8, lift, Math.max(15, focusPos.z * 0.4 + 21));
      this.camTarget.lerp(focusPos, 0.28);
    } else if (mode === 'orbit') {
      const a = this.time * 0.14;
      this.camPosGoal.set(Math.sin(a) * 44, 15.5, Math.cos(a) * 44);
      this.camTarget.set(0, 2.2, 0);
    } else if (mode === 'broadcast') {
      this.camPosGoal.set(2.4, 7.6, -24.5);
      this.camTarget.set(0, 1.3, 6.2);
    } else if (mode === 'pro') {
      this.camPosGoal.set(-1.3, 2.35, 14.3);
      this.camTarget.set(0.1, 1.15, -4.5);
    } else if (mode === 'bowling') {
      this.camPosGoal.set(1.5, 4.35, -18.5);
      this.camTarget.set(0, 0.65, 5.8);
    } else {
      // Classic RC24/DC24 batsman view
      this.camPosGoal.set(0.25, 2.72, 16.4);
      this.camTarget.set(0, 1.15, -4.5);
    }

    const lerpSpeed = ballInFlight ? 4.8 : 5.4;
    this.camera.position.lerp(this.camPosGoal, Math.min(1, dt * lerpSpeed));

    if (this.camShake > 0.005) {
      this.camera.position.x += (Math.random() - 0.5) * this.camShake;
      this.camera.position.y += (Math.random() - 0.5) * this.camShake;
      this.camShake *= Math.pow(0.06, dt);
    }
    this.camera.lookAt(this.camTarget);
  }

  stepEffects(dt) {
    this.time += dt;
    // Animate perimeter LED board
    if (this.bannerTex) this.bannerTex.offset.x += dt * 0.04;

    // Stumps physics
    if (this.stumpBroken) {
      for (const b of this.stumpBodies) {
        b.vel.y -= 18 * dt;
        b.mesh.position.addScaledVector(b.vel, dt);
        b.mesh.rotation.x += b.rot.x * dt;
        b.mesh.rotation.y += b.rot.y * dt;
        b.mesh.rotation.z += b.rot.z * dt;
        if (b.mesh.position.y < 0.06) {
          b.mesh.position.y = 0.06;
          b.vel.y *= -0.32;
          b.vel.x *= 0.72;
          b.vel.z *= 0.72;
          b.rot.multiplyScalar(0.6);
        }
      }
    }

    // Fireworks particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.vel.y -= 12 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.material.opacity = Math.max(0, p.life);
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
      }
    }
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
