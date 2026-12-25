import * as THREE from 'three';
import { LIGHTING, STADIUMS } from './data.js';
import { applyRealTeamPalette, applyRealSkinTone, playRealAnim } from './model_loader.js';

export const PITCH_HALF_LEN = 10.06;
export const STRIKER_STUMP_Z = PITCH_HALF_LEN;
export const BOWLER_STUMP_Z = -PITCH_HALF_LEN;

function makeGrassTexture(stad) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  ctx.fillStyle = stad.grassA;
  ctx.fillRect(0, 0, c.width, c.height);

  if (stad.grassPattern === 'radial') {
    const cx = 512, cy = 512;
    for (let r = 560; r > 0; r -= 32) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = (Math.floor(r / 32) % 2 === 0) ? stad.grassA : stad.grassB;
      ctx.fill();
    }
  } else if (stad.grassPattern === 'checker') {
    const s = 64;
    for (let x = 0; x < 1024; x += s) {
      for (let y = 0; y < 1024; y += s) {
        ctx.fillStyle = ((x / s + y / s) % 2 === 0) ? stad.grassA : stad.grassB;
        ctx.fillRect(x, y, s, s);
      }
    }
  } else {
    const stripes = 20;
    const sw = c.width / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? stad.grassA : stad.grassB;
      ctx.fillRect(i * sw, 0, sw + 1, c.height);
    }
  }

  // Subtle turf grain & mowing light falloff
  const vig = ctx.createRadialGradient(512, 512, 120, 512, 512, 512);
  vig.addColorStop(0, 'rgba(255,255,220,0.06)');
  vig.addColorStop(1, 'rgba(0,18,8,0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(220,255,190,0.07)' : 'rgba(6,32,14,0.09)';
    ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makePitchTextures(stad) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d');

  const bump = document.createElement('canvas');
  bump.width = 256;
  bump.height = 512;
  const bctx = bump.getContext('2d');
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 256, 512);

  // Rolled clay base
  const g = ctx.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0, stad.pitchColorA);
  g.addColorStop(0.18, stad.pitchColorB);
  g.addColorStop(0.5, stad.pitchColorB);
  g.addColorStop(0.82, stad.pitchColorB);
  g.addColorStop(1, stad.pitchColorA);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 1024);

  // Fine soil grain & subtle dry cracks
  for (let i = 0; i < 7500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 1024;
    const r = Math.random();
    ctx.fillStyle = r < 0.14 ? 'rgba(65,105,40,0.2)' : r < 0.5 ? 'rgba(118,86,44,0.16)' : 'rgba(255,244,218,0.15)';
    ctx.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 4);
    bctx.fillStyle = r > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.18)';
    bctx.fillRect(x / 2, y / 2, 2, 2);
  }

  // Hairline natural pitch cracks
  ctx.strokeStyle = 'rgba(85,58,28,0.28)';
  ctx.lineWidth = 1.5;
  for (let k = 0; k < 28; k++) {
    let cx = 60 + Math.random() * 392;
    let cy = 80 + Math.random() * 864;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let s = 0; s < 4; s++) {
      cx += (Math.random() - 0.5) * 20;
      cy += (Math.random() - 0.5) * 18;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  // Bowler landing footmarks & wear patches
  const scuff = (yPos) => {
    const sg = ctx.createRadialGradient(256, yPos, 10, 256, yPos, 118);
    sg.addColorStop(0, 'rgba(98,68,36,0.45)');
    sg.addColorStop(1, 'rgba(98,68,36,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(0, yPos - 120, 512, 240);
  };
  scuff(165);
  scuff(858);

  // Crisp chalk creases
  ctx.fillStyle = 'rgba(252,253,255,0.94)';
  const drawEnd = (stumpY, dir) => {
    const popY = stumpY + dir * 60;
    ctx.fillRect(72, stumpY - 3, 368, 6);
    ctx.fillRect(16, popY - 4, 480, 9);
    ctx.fillRect(72, Math.min(stumpY, popY), 8, Math.abs(popY - stumpY) + (dir > 0 ? 40 : 0));
    ctx.fillRect(432, Math.min(stumpY, popY), 8, Math.abs(popY - stumpY) + (dir > 0 ? 40 : 0));
    if (dir < 0) {
      ctx.fillRect(72, popY - 40, 8, 40);
      ctx.fillRect(432, popY - 40, 8, 40);
    }
  };
  drawEnd(46, 1);
  drawEnd(978, -1);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const bumpMap = new THREE.CanvasTexture(bump);
  return { map, bumpMap };
}

function makeCrowdTexture(baseColor, palette) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 256);

  for (let row = 0; row < 28; row++) {
    const y = row * (256 / 28);
    ctx.fillStyle = row % 2 === 0 ? 'rgba(0,0,0,0.28)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(0, y, 512, 3);
    // Concrete aisles
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(126, y, 8, 9);
    ctx.fillRect(382, y, 8, 9);
    for (let x = 0; x < 512; x += 5) {
      if (Math.random() > 0.1) {
        ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
        ctx.globalAlpha = 0.55 + Math.random() * 0.45;
        ctx.fillRect(x + Math.random() * 1.5, y + 2, 3.6, 5.8);
      }
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(9, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBannerTexture(accentHex = '#a3e635') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 64;
  const ctx = c.getContext('2d');
  const blocks = [
    { bg: '#09111f', fg: accentHex, text: 'CREASE 24 PRO' },
    { bg: '#1e3a8a', fg: '#ffffff', text: 'WORLD BROADCAST' },
    { bg: '#0f172a', fg: '#facc15', text: '4K STADIUM LIVE' },
    { bg: '#064e3b', fg: '#ecfccb', text: 'PLAY BIG  •  MAX 6' }
  ];
  const bw = c.width / blocks.length;
  blocks.forEach((b, i) => {
    ctx.fillStyle = b.bg;
    ctx.fillRect(i * bw, 0, bw, 64);
    ctx.fillStyle = b.fg;
    ctx.font = '900 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.text, i * bw + bw / 2, 33);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSkyTexture(topHex, bottomHex, addClouds = false) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, topHex);
  g.addColorStop(0.68, bottomHex);
  g.addColorStop(1, bottomHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  if (addClouds) {
    for (let i = 0; i < 18; i++) {
      const cx = Math.random() * 512;
      const cy = 28 + Math.random() * 110;
      const r = 18 + Math.random() * 34;
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      cg.addColorStop(0, 'rgba(255,255,255,0.22)');
      cg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cg;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
  }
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

function makeGlowTexture(colorHex = '#fff6d6') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, colorHex);
  g.addColorStop(0.28, 'rgba(255,244,204,0.55)');
  g.addColorStop(1, 'rgba(255,244,204,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function createJerseyNumberTexture(num) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '900 72px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(num || 18), 64, 68);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Anatomical, smooth broadcast-realistic cricketer rig
function createPlayerRig(opts = {}) {
  const {
    isBatter = false, isKeeper = false, isUmpire = false,
    jersey = '#1d4ed8', accent = '#f97316', helmet = '#172554', pants = '#1e3a8a', pads = '#e2e8f0'
  } = opts;

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const skinMat = new THREE.MeshStandardMaterial({ color: '#c88d61', roughness: 0.54 });
  const jerseyMat = new THREE.MeshStandardMaterial({ color: jersey, roughness: 0.62 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.45 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pants, roughness: 0.68 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: helmet, roughness: 0.25, metalness: 0.3 });
  const padMat = new THREE.MeshStandardMaterial({ color: pads, roughness: 0.52 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.42 });
  const numMat = new THREE.MeshBasicMaterial({ map: createJerseyNumberTexture(18), transparent: true, opacity: 0.85, depthWrite: false });

  // Ground shadow blob
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.22, 1.22),
    new THREE.MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  // Pelvis / hips
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.165, 0.16, 12), pantsMat);
  pelvis.position.set(0, 0.96, 0);
  body.add(pelvis);

  // Tapered realistic legs with sculpted batting pads & knee rolls
  const makeLeg = (xOff) => {
    const leg = new THREE.Group();
    leg.position.set(xOff, 0.94, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.28, 6, 10), pantsMat);
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    leg.add(thigh);

    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), isBatter || isKeeper ? padMat : pantsMat);
    knee.position.y = -0.44;
    leg.add(knee);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.28, 6, 10), isBatter || isKeeper ? padMat : pantsMat);
    shin.position.y = -0.66;
    shin.castShadow = true;
    leg.add(shin);

    if (isBatter || isKeeper) {
      const padFront = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.34, 6, 10), padMat);
      padFront.scale.set(1.0, 1.0, 0.56);
      padFront.position.set(0, -0.58, 0.068);
      leg.add(padFront);
      // Horizontal knee roll ribs for authentic cricket pad detail
      [-0.41, -0.46, -0.51].forEach((ry) => {
        const roll = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.036, 0.055), padMat);
        roll.position.set(0, ry, 0.095);
        leg.add(roll);
      });
    }

    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.14, 5, 8), shoeMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(0, -0.89, 0.055);
    leg.add(shoe);
    return leg;
  };
  const legL = makeLeg(-0.14);
  const legR = makeLeg(0.14);
  body.add(legL, legR);

  // Tapered athletic torso
  const torso = new THREE.Group();
  torso.position.set(0, 1.24, 0);
  body.add(torso);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.178, 0.56, 14), jerseyMat);
  chest.scale.set(1.05, 1.0, 0.68);
  chest.castShadow = true;
  torso.add(chest);

  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 6, 10), jerseyMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.set(0, 0.24, 0);
  shoulders.scale.set(1, 1, 0.78);
  torso.add(shoulders);

  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.205, 0.11, 14), accentMat);
  stripe.scale.set(1.06, 1.0, 0.71);
  stripe.position.y = 0.08;
  torso.add(stripe);

  // Team crest emblem on left chest + sporty belt band at waist
  const crest = new THREE.Mesh(new THREE.CircleGeometry(0.042, 12), new THREE.MeshBasicMaterial({ color: '#facc15' }));
  crest.position.set(0.11, 0.14, 0.168);
  torso.add(crest);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.182, 0.182, 0.04, 14), new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.5 }));
  belt.scale.set(1.02, 1.0, 0.69);
  belt.position.y = -0.26;
  torso.add(belt);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.105, 0.06, 12), accentMat);
  collar.position.y = 0.31;
  torso.add(collar);

  // Back jersey number decal (visible from behind batsman camera!)
  const numPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), numMat);
  numPlane.position.set(0, 0.03, -0.172);
  numPlane.rotation.y = Math.PI;
  torso.add(numPlane);

  // Neck + sculpted head + helmet/cap
  const head = new THREE.Group();
  head.position.set(0, 0.52, 0);
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.12, 10), skinMat);
  neck.position.y = -0.15;
  head.add(neck);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.158, 16, 14), skinMat);
  skull.scale.set(0.92, 1.06, 0.98);
  skull.castShadow = true;
  head.add(skull);

  // Stylized realistic human facial features (eyes, brows, nose, ears, hair & jawline beard tint)
  const hairMat = new THREE.MeshStandardMaterial({ color: '#1c1917', roughness: 0.78 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#111827' });
  [-0.052, 0.052].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), eyeMat);
    eye.position.set(ex, 0.018, 0.144);
    head.add(eye);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.012, 0.016), hairMat);
    brow.position.set(ex, 0.045, 0.142);
    head.add(brow);
  });
  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.028, 4, 6), skinMat);
  nose.position.set(0, -0.015, 0.152);
  head.add(nose);
  [-0.144, 0.144].forEach((erx) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), skinMat);
    ear.scale.set(0.45, 0.95, 0.7);
    ear.position.set(erx, -0.005, 0.01);
    head.add(ear);
  });
  // Athletic haircut peeking behind helmet/cap + subtle jawline stubble
  const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.152, 12, 10, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.3), hairMat);
  backHair.position.set(0, -0.015, -0.02);
  head.add(backHair);
  if (!isUmpire) {
    const beard = new THREE.Mesh(
      new THREE.SphereGeometry(0.132, 12, 8, 0, Math.PI, Math.PI * 0.58, Math.PI * 0.25),
      new THREE.MeshStandardMaterial({ color: '#292524', roughness: 0.9, transparent: true, opacity: 0.55 })
    );
    beard.position.set(0, -0.022, 0.032);
    head.add(beard);
  }

  if (isBatter) {
    const helm = new THREE.Mesh(
      new THREE.SphereGeometry(0.184, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.66),
      helmetMat
    );
    helm.rotation.x = -0.2;
    helm.position.y = 0.015;
    head.add(helm);
    const peak = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.15), helmetMat);
    peak.position.set(0, 0.045, 0.18);
    peak.rotation.x = 0.12;
    head.add(peak);
    // Metallic curved face grille
    const barMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.2 });
    [-0.02, -0.055, -0.09].forEach((gy) => {
      const bar = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.006, 6, 18, Math.PI * 0.72), barMat);
      bar.rotation.x = Math.PI / 2;
      bar.rotation.z = Math.PI * 0.14;
      bar.position.set(0, gy, 0.045);
      head.add(bar);
    });
  } else {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.168, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      isUmpire ? new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.6 }) : helmetMat
    );
    cap.position.y = 0.02;
    head.add(cap);
    const brim = new THREE.Mesh(
      new THREE.BoxGeometry(isUmpire ? 0.34 : 0.2, 0.02, isUmpire ? 0.34 : 0.13),
      isUmpire ? new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.6 }) : helmetMat
    );
    brim.position.set(0, 0.055, isUmpire ? 0 : 0.16);
    head.add(brim);
  }

  // Smooth rounded arms with elbow joints & batting gloves
  const makeArm = (xOff) => {
    const arm = new THREE.Group();
    arm.position.set(xOff, 0.22, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.2, 6, 10), jerseyMat);
    upper.position.y = -0.13;
    upper.castShadow = true;
    arm.add(upper);

    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), skinMat);
    elbow.position.y = -0.26;
    arm.add(elbow);

    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.21, 6, 10), skinMat);
    fore.position.y = -0.39;
    arm.add(fore);

    const glove = new THREE.Mesh(
      new THREE.SphereGeometry(isBatter || isKeeper ? 0.088 : 0.056, 10, 10),
      isBatter || isKeeper ? padMat : skinMat
    );
    glove.position.y = -0.54;
    arm.add(glove);
    return arm;
  };
  const armL = makeArm(-0.295);
  const armR = makeArm(0.295);
  torso.add(armL, armR);

  // Realistic English willow bat with raised spine & dark rubber grip
  let batPivot = null;
  if (isBatter) {
    batPivot = new THREE.Group();
    batPivot.position.set(0.02, -0.52, 0.06);
    armR.add(batPivot);

    const grip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.021, 0.022, 0.30, 10),
      new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.78 })
    );
    grip.position.y = -0.14;
    batPivot.add(grip);

    const bladeMat = new THREE.MeshStandardMaterial({ color: '#ecd09b', roughness: 0.42 });
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.62, 0.042), bladeMat);
    blade.position.y = -0.58;
    blade.castShadow = true;
    batPivot.add(blade);

    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.56, 0.058), bladeMat);
    spine.position.set(0, -0.59, -0.015);
    batPivot.add(spine);

    const sticker = new THREE.Mesh(
      new THREE.BoxGeometry(0.095, 0.23, 0.046),
      new THREE.MeshStandardMaterial({ color: '#a3e635', roughness: 0.35 })
    );
    sticker.position.y = -0.52;
    batPivot.add(sticker);
  }

  return {
    root, body, torso, head, legL, legR, armL, armR, batPivot,
    mats: { jerseyMat, accentMat, helmetMat, pantsMat, padMat, skinMat, numMat },
    diveTimer: 0, diveSide: 1, lastNum: 18
  };
}

function applyPlayerProfile(rig, player) {
  if (!player) return;
  const h = player.h || 1.0;
  if (rig.realModel) {
    rig.realModel.scale.setScalar(h * 1.0);
    if (player.skin) applyRealSkinTone(rig, player.skin);
  }
  rig.body.scale.set(0.96 + (h - 1) * 0.35, h, 0.96 + (h - 1) * 0.35);
  if (player.skin) rig.mats.skinMat.color.set(player.skin);
  const num = player.num || 18;
  if (rig.lastNum !== num) {
    rig.lastNum = num;
    rig.mats.numMat.map = createJerseyNumberTexture(num);
    rig.mats.numMat.needsUpdate = true;
  }
}

function updatePlayerColors(rig, team, whites = false) {
  if (rig.realKit) {
    applyRealTeamPalette(rig, team, whites);
    return;
  }
  if (whites) {
    rig.mats.jerseyMat.color.set('#f8fafc');
    rig.mats.accentMat.color.set(team.jersey);
    rig.mats.pantsMat.color.set('#f1f5f9');
    rig.mats.helmetMat.color.set(team.helmet);
    rig.mats.padMat.color.set('#f8fafc');
  } else {
    rig.mats.jerseyMat.color.set(team.jersey);
    rig.mats.accentMat.color.set(team.accent);
    rig.mats.helmetMat.color.set(team.helmet);
    rig.mats.pantsMat.color.set(team.pants);
    rig.mats.padMat.color.set(team.pads);
  }
}

export class CricketScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 460);
    this.cameraMode = 'batsman';
    this.camTarget = new THREE.Vector3(0, 1.3, -4);
    this.camPosGoal = new THREE.Vector3(0.35, 2.55, 16.5);
    this.camShake = 0;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.texLoader = new THREE.TextureLoader();
    this.realTurfTex = null;
    this.realCrowdTex = null;
    this.texLoader.load('./assets/ui/turf_real.jpg', (t) => {
      t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(4, 4); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      this.realTurfTex = t;
      if (this.outfieldMat) { this.outfieldMat.map = t; this.outfieldMat.needsUpdate = true; }
    });
    this.texLoader.load('./assets/ui/crowd_real.jpg', (t) => {
      t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
      t.repeat.set(6, 1); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      this.realCrowdTex = t;
      if (this.crowdMat) {
        this.crowdMat.map = t;
        this.crowdMat.emissive = new THREE.Color('#ffffff');
        this.crowdMat.emissiveMap = t;
        this.crowdMat.emissiveIntensity = 0.28;
        this.crowdMat.needsUpdate = true;
      }
    });
    this.time = 0;
    this.trailPoints = [];
    this.particles = [];
    this.stumpBroken = false;
    this.stumpBodies = [];
    this.boundaryR = 62;
    this.currentStadium = STADIUMS.wankhede;
    this.currentLightKey = 'night';
    this.umpireSignal = 'idle';
    this.umpireTimer = 0;
    this.flags = [];

    this._buildLights();
    this._buildStadiumGroup();
    this._buildPitchAndStumps();
    this._buildBallAndMarker();
    this._buildPlayers();
    this.setStadium('wankhede');
    this.setLighting('night');

    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  _buildLights() {
    this.hemiLight = new THREE.HemisphereLight('#c8e4ff', '#1b4420', 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#fff8e7', 0.85);
    this.sunLight.position.set(30, 50, 24);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 150;
    const d = 34;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.scene.add(this.sunLight);

    this.floodLights = [];
    this.floodHalos = [];
    this.floodBulbs = [];
    [[58, 44, 58], [-58, 44, 58], [58, 44, -58], [-58, 44, -58]].forEach(([x, y, z]) => {
      const fl = new THREE.PointLight('#fff6de', 1.6, 210, 0.72);
      fl.position.set(x, y, z);
      this.scene.add(fl);
      this.floodLights.push(fl);
    });

    // Dedicated broadcast hero fill light behind striker camera so real human jerseys/faces pop!
    const playerKey = new THREE.DirectionalLight('#f8fafc', 1.15);
    playerKey.position.set(-4, 9, 22);
    this.scene.add(playerKey);
  }

  _buildStadiumGroup() {
    this.stadiumGroup = new THREE.Group();
    this.scene.add(this.stadiumGroup);
  }

  setStadium(stadiumId) {
    const stad = STADIUMS[stadiumId] || STADIUMS.wankhede;
    this.currentStadium = stad;
    this.boundaryR = stad.boundaryR;

    // Clear old stadium meshes
    while (this.stadiumGroup.children.length) {
      const child = this.stadiumGroup.children[0];
      this.stadiumGroup.remove(child);
    }
    this.floodBulbs = [];
    this.floodHalos = [];
    this.flags = [];

    const R = stad.boundaryR;

    // Outfield (real photorealistic mowed grass texture!)
    this.outfieldMat = new THREE.MeshStandardMaterial({
      map: this.realTurfTex || makeGrassTexture(stad),
      roughness: 0.86
    });
    const outfield = new THREE.Mesh(
      new THREE.CircleGeometry(R + 12, 84),
      this.outfieldMat
    );
    outfield.rotation.x = -Math.PI / 2;
    outfield.receiveShadow = true;
    this.stadiumGroup.add(outfield);

    // 30-yard dashed circle
    const pts = [];
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * 27.5, 0.03, Math.sin(a) * 27.5));
    }
    const inner = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineDashedMaterial({ color: '#ffffff', dashSize: 1.5, gapSize: 1.1, transparent: true, opacity: 0.75 })
    );
    inner.computeLineDistances();
    this.stadiumGroup.add(inner);

    // Boundary rope
    const rope = new THREE.Mesh(
      new THREE.TorusGeometry(R, 0.25, 10, 96),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', emissive: stad.fasciaColor, emissiveIntensity: 0.16, roughness: 0.35 })
    );
    rope.rotation.x = Math.PI / 2;
    rope.position.y = 0.22;
    this.stadiumGroup.add(rope);

    // LED perimeter ad wall
    this.bannerTex = makeBannerTexture(stad.fasciaColor);
    const adWall = new THREE.Mesh(
      new THREE.CylinderGeometry(R + 5, R + 5, 1.55, 72, 1, true),
      new THREE.MeshStandardMaterial({ map: this.bannerTex, side: THREE.BackSide, emissive: '#1e293b', emissiveIntensity: 0.5 })
    );
    adWall.position.y = 0.78;
    this.stadiumGroup.add(adWall);

    // Crowd tiers (real photorealistic 3-tier packed stadium bowl!)
    const crowdTex = this.realCrowdTex || makeCrowdTexture(LIGHTING[this.currentLightKey]?.crowdBase || '#182844', stad.seatPalette);
    this.crowdMat = new THREE.MeshStandardMaterial({
      map: crowdTex,
      emissive: this.realCrowdTex ? '#ffffff' : '#000000',
      emissiveMap: this.realCrowdTex || null,
      emissiveIntensity: this.realCrowdTex ? 0.28 : 0,
      side: THREE.BackSide,
      roughness: 0.88
    });
    const tierHeight = stad.tiers === 3 ? 28 : 22;
    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(R + 28, R + 6.5, tierHeight, 72, 1, true),
      this.crowdMat
    );
    bowl.position.y = tierHeight / 2 + 0.5;
    this.stadiumGroup.add(bowl);

    // Mid-tier LED ribbon ring
    const midRibbon = new THREE.Mesh(
      new THREE.TorusGeometry(R + 14.5, 0.28, 6, 72),
      new THREE.MeshBasicMaterial({ color: stad.fasciaColor })
    );
    midRibbon.rotation.x = Math.PI / 2;
    midRibbon.position.y = stad.tiers === 3 ? 13 : 10.5;
    this.stadiumGroup.add(midRibbon);

    // Roof canopy
    const roofY = tierHeight + 0.6;
    const roof = new THREE.Mesh(
      new THREE.RingGeometry(R + 9, R + 30, 72),
      new THREE.MeshStandardMaterial({ color: stad.roofColor, side: THREE.DoubleSide, roughness: 0.52, metalness: 0.32 })
    );
    roof.rotation.x = Math.PI / 2;
    roof.position.y = roofY;
    this.stadiumGroup.add(roof);

    // Iconic Dubai Ring of Fire glowing canopy or fascia trim
    const fascia = new THREE.Mesh(
      new THREE.TorusGeometry(R + 9.2, stad.style === 'ring' ? 0.85 : 0.34, 10, 72),
      new THREE.MeshBasicMaterial({ color: stad.fasciaColor })
    );
    fascia.rotation.x = Math.PI / 2;
    fascia.position.y = roofY - 0.3;
    this.stadiumGroup.add(fascia);

    // Subtle city skyline silhouettes outside stadium roof for real-world depth!
    const cityMat = new THREE.MeshBasicMaterial({ color: '#081226', transparent: true, opacity: 0.72 });
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2;
      const bw = 12 + Math.random() * 14;
      const bh = 22 + Math.random() * 44;
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bw * 0.8), cityMat);
      bldg.position.set(Math.cos(ang) * (R + 68), bh / 2, Math.sin(ang) * (R + 68));
      bldg.lookAt(0, bh / 2, 0);
      this.stadiumGroup.add(bldg);
    }

    // Elevated glass broadcast press box / commentary gantry
    const pressBox = new THREE.Mesh(
      new THREE.BoxGeometry(26, 4.5, 4.2),
      new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.6, roughness: 0.25, emissive: '#1e3a8a', emissiveIntensity: 0.35 })
    );
    pressBox.position.set(0, roofY - 4.5, R + 21);
    this.stadiumGroup.add(pressBox);

    // Lord's iconic cream heritage pavilion facade behind striker sightscreen
    if (stad.style === 'pavilion') {
      const pav = new THREE.Mesh(
        new THREE.BoxGeometry(36, 18, 6),
        new THREE.MeshStandardMaterial({ color: '#f5efe1', roughness: 0.72 })
      );
      pav.position.set(0, 9, R + 12);
      this.stadiumGroup.add(pav);
      const pavRoof = new THREE.Mesh(
        new THREE.BoxGeometry(38, 2.5, 7),
        new THREE.MeshStandardMaterial({ color: '#7f1d1d', roughness: 0.6 })
      );
      pavRoof.position.set(0, 19, R + 12);
      this.stadiumGroup.add(pavRoof);
    }

    // Floodlight towers + soft additive glow halos
    const towerMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.6, roughness: 0.4 });
    const glowMatTemplate = makeGlowTexture('#fff5cf');
    const tr = R + 2;
    [[tr, tr], [-tr, tr], [tr, -tr], [-tr, -tr]].forEach(([tx, tz]) => {
      const grp = new THREE.Group();
      grp.position.set(tx * 0.78, 0, tz * 0.78);
      grp.lookAt(0, 0, 0);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.5, roofY + 18, 8), towerMat);
      pole.position.y = (roofY + 18) / 2;
      grp.add(pole);

      const head = new THREE.Mesh(new THREE.BoxGeometry(11.5, 5.4, 1.4), towerMat);
      head.position.set(0, roofY + 18, 0.7);
      grp.add(head);

      const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff8db' });
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 4.3), bulbMat);
      panel.position.set(0, roofY + 18, 1.45);
      grp.add(panel);
      this.floodBulbs.push(bulbMat);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: glowMatTemplate, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.72, depthWrite: false })
      );
      halo.position.set(0, roofY + 18, 2.5);
      halo.scale.set(28, 20, 1);
      grp.add(halo);
      this.floodHalos.push(halo);

      this.stadiumGroup.add(grp);
    });

    // Fluttering stadium flags along roof
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const fx = Math.cos(ang) * (R + 12);
      const fz = Math.sin(ang) * (R + 12);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.2, 6), towerMat);
      pole.position.set(fx, roofY + 2.1, fz);
      this.stadiumGroup.add(pole);
      const flag = new THREE.Mesh(
        new THREE.PlaneGeometry(2.4, 1.25),
        new THREE.MeshBasicMaterial({ color: stad.seatPalette[i % stad.seatPalette.length], side: THREE.DoubleSide })
      );
      flag.position.set(fx + 1.2, roofY + 3.4, fz);
      flag.userData.phase = i * 0.8;
      this.stadiumGroup.add(flag);
      this.flags.push(flag);
    }

    // Sightscreens
    const ssMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.6 });
    const ss1 = new THREE.Mesh(new THREE.BoxGeometry(16, 6.2, 0.6), ssMat);
    ss1.position.set(0, 3.1, -(R + 3.5));
    const ss2 = new THREE.Mesh(new THREE.BoxGeometry(16, 6.2, 0.6), ssMat);
    ss2.position.set(0, 3.1, R + 3.5);
    this.stadiumGroup.add(ss1, ss2);

    // Jumbotron above sightscreen
    if (!this.jumboCanvas) {
      this.jumboCanvas = document.createElement('canvas');
      this.jumboCanvas.width = 512;
      this.jumboCanvas.height = 192;
      this.jumboTex = new THREE.CanvasTexture(this.jumboCanvas);
      this.jumboTex.colorSpace = THREE.SRGBColorSpace;
    }
    const jumbo = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 9),
      new THREE.MeshBasicMaterial({ map: this.jumboTex })
    );
    jumbo.position.set(0, 14.8, -(R + 11));
    this.stadiumGroup.add(jumbo);

    // Refresh pitch texture matching stadium clay color
    if (this.pitchMesh) {
      const pt = makePitchTextures(stad);
      this.pitchMesh.material.map = pt.map;
      this.pitchMesh.material.bumpMap = pt.bumpMap;
      this.pitchMesh.material.bumpScale = 0.04;
      this.pitchMesh.material.needsUpdate = true;
    }

    this.setLighting(this.currentLightKey);
  }

  updateJumbotron(line1, line2, line3 = '') {
    if (!this.jumboCanvas) return;
    const ctx = this.jumboCanvas.getContext('2d');
    ctx.fillStyle = '#061124';
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = this.currentStadium.fasciaColor || '#a3e635';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 180);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(line1, 256, 50);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 54px system-ui, sans-serif';
    ctx.fillText(line2, 256, 118);
    ctx.fillStyle = '#a3e635';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(line3, 256, 160);
    this.jumboTex.needsUpdate = true;
  }

  _buildPitchAndStumps() {
    const pt = makePitchTextures(STADIUMS.wankhede);
    this.pitchMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 22.8),
      new THREE.MeshStandardMaterial({ map: pt.map, bumpMap: pt.bumpMap, bumpScale: 0.04, roughness: 0.9 })
    );
    this.pitchMesh.rotation.x = -Math.PI / 2;
    this.pitchMesh.position.y = 0.02;
    this.pitchMesh.receiveShadow = true;
    this.scene.add(this.pitchMesh);

    const woodMat = new THREE.MeshStandardMaterial({ color: '#f3d8a3', roughness: 0.38 });
    const makeWicketSet = (zPos) => {
      const grp = new THREE.Group();
      const parts = [];
      [-0.114, 0, 0.114].forEach((x) => {
        const s = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.021, 0.72, 10), woodMat);
        s.position.set(x, 0.36, zPos);
        s.castShadow = true;
        s.userData.homePos = s.position.clone();
        grp.add(s);
        parts.push(s);
      });
      [-0.057, 0.057].forEach((x) => {
        const bail = new THREE.Mesh(
          new THREE.CylinderGeometry(0.012, 0.012, 0.105, 8),
          new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ef4444', emissiveIntensity: 0.45 })
        );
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
    this.ball = new THREE.Group();
    this.ballShellMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.22, metalness: 0.12 });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.072, 18, 18), this.ballShellMat);
    sphere.castShadow = true;
    this.ballSeamMat = new THREE.MeshBasicMaterial({ color: '#991b1b' });
    const seam = new THREE.Mesh(new THREE.TorusGeometry(0.073, 0.008, 6, 22), this.ballSeamMat);
    this.ball.add(sphere, seam);
    this.ball.position.set(0, 1.8, -8.5);
    this.scene.add(this.ball);

    this.ballShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.46),
      new THREE.MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, depthWrite: false })
    );
    this.ballShadow.rotation.x = -Math.PI / 2;
    this.ballShadow.position.y = 0.03;
    this.scene.add(this.ballShadow);

    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(26 * 3), 3));
    this.trailMat = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 });
    this.trailLine = new THREE.Line(trailGeo, this.trailMat);
    this.scene.add(this.trailLine);

    this.pitchMarker = new THREE.Group();
    const outer = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.47, 30),
      new THREE.MeshBasicMaterial({ color: '#a3e635', side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
    );
    outer.rotation.x = -Math.PI / 2;
    const inner = new THREE.Mesh(
      new THREE.CircleGeometry(0.14, 20),
      new THREE.MeshBasicMaterial({ color: '#a3e635', side: THREE.DoubleSide, transparent: true, opacity: 0.58 })
    );
    inner.rotation.x = -Math.PI / 2;
    this.pitchMarker.add(outer, inner);
    this.pitchMarkerOuter = outer;
    this.pitchMarkerInner = inner;
    this.pitchMarker.position.set(0.25, 0.045, 5.2);
    this.scene.add(this.pitchMarker);

    // DRS Hawk-Eye 3D Ball Tracking projection group
    this.drsGroup = new THREE.Group();
    this.drsGroup.visible = false;
    this.scene.add(this.drsGroup);
  }

  showDrsVisual(pitchPt, hitPt, stumpPt, hitting = false) {
    while (this.drsGroup.children.length) this.drsGroup.remove(this.drsGroup.children[0]);
    const color = hitting ? '#ef4444' : '#22c55e';
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.72 });

    // Glowing pitching mat marker
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.30, 24), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pitchPt.x, 0.05, pitchPt.z);
    this.drsGroup.add(ring);

    // Trajectory tube from bounce -> impact -> stumps
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(pitchPt.x, 0.08, pitchPt.z),
      new THREE.Vector3(hitPt.x, Math.max(0.22, hitPt.y), hitPt.z),
      new THREE.Vector3(stumpPt.x, Math.max(0.2, stumpPt.y), stumpPt.z)
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.075, 8, false), mat);
    this.drsGroup.add(tube);

    const hitBall = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), new THREE.MeshBasicMaterial({ color: '#facc15' }));
    hitBall.position.set(hitPt.x, Math.max(0.2, hitPt.y), hitPt.z);
    this.drsGroup.add(hitBall);

    this.drsGroup.visible = true;
  }

  clearDrsVisual() {
    this.drsGroup.visible = false;
  }

  applyPlayerVisuals(strikerObj, nonStrikerObj, bowlerObj) {
    applyPlayerProfile(this.striker, strikerObj);
    applyPlayerProfile(this.nonStriker, nonStrikerObj);
    applyPlayerProfile(this.bowler, bowlerObj);
  }

  triggerFielderDive(fielder, side = 1) {
    if (!fielder) return;
    fielder.diveTimer = 0.72;
    fielder.diveSide = side;
    if (fielder.realModel) {
      playRealAnim(fielder, side >= 0 ? 'diveRight' : 'diveLeft', false, 1.35);
    }
    // Small turf dust burst
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 5, 5),
        new THREE.MeshBasicMaterial({ color: '#c8a978', transparent: true, opacity: 0.7 })
      );
      m.position.copy(fielder.root.position).add(new THREE.Vector3((Math.random() - 0.5) * 0.6, 0.15, (Math.random() - 0.5) * 0.6));
      this.scene.add(m);
      this.particles.push({ mesh: m, vel: new THREE.Vector3((Math.random() - 0.5) * 3, 1.8 + Math.random(), (Math.random() - 0.5) * 3), life: 0.45 });
    }
  }

  setBallColor(mode = 'white') {
    if (mode === 'red') {
      this.ballShellMat.color.set('#b91c1c');
      this.ballSeamMat.color.set('#fff7ed');
    } else {
      this.ballShellMat.color.set('#f8fafc');
      this.ballSeamMat.color.set('#991b1b');
    }
  }

  _buildPlayers() {
    this.striker = createPlayerRig({ isBatter: true });
    this.striker.root.position.set(-0.62, 0, STRIKER_STUMP_Z - 0.85);
    this.striker.root.rotation.y = Math.PI * 0.62;
    this.scene.add(this.striker.root);

    this.nonStriker = createPlayerRig({ isBatter: true });
    this.nonStriker.root.position.set(-0.98, 0, BOWLER_STUMP_Z + 1.0);
    this.nonStriker.root.rotation.y = 0;
    this.scene.add(this.nonStriker.root);

    this.bowler = createPlayerRig({});
    this.bowler.root.position.set(0.85, 0, BOWLER_STUMP_Z - 7.5);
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

    this.umpire = createPlayerRig({
      isUmpire: true, jersey: '#0f172a', accent: '#f97316', helmet: '#f8fafc', pants: '#0f172a', pads: '#f8fafc'
    });
    this.umpire.root.position.set(0, 0, BOWLER_STUMP_Z - 2.3);
    this.scene.add(this.umpire.root);
  }

  applyTeamColors(batTeam, bowlTeam, whites = false) {
    updatePlayerColors(this.striker, batTeam, whites);
    updatePlayerColors(this.nonStriker, batTeam, whites);
    updatePlayerColors(this.bowler, bowlTeam, whites);
    updatePlayerColors(this.keeper, bowlTeam, whites);
    this.fielders.forEach((f) => updatePlayerColors(f, bowlTeam, whites));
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
    this.currentLightKey = key;
    const p = LIGHTING[key] || LIGHTING.night;
    this.scene.background = makeSkyTexture(p.skyTop, p.skyBottom, key !== 'night');
    this.scene.fog = new THREE.Fog(p.fog, 125, 310);
    this.hemiLight.intensity = p.ambient;
    this.sunLight.color.set(p.sunColor);
    this.sunLight.intensity = p.sunInt;
    this.floodLights.forEach((fl) => {
      fl.color.set(p.floodColor);
      fl.intensity = p.floodInt;
    });
    this.floodBulbs.forEach((b) => b.color.set(p.floodOn ? '#fff8db' : '#94a3b8'));
    this.floodHalos.forEach((h) => { h.visible = p.floodOn; h.material.opacity = key === 'night' ? 0.72 : 0.36; });
    if (this.crowdMat && !this.realCrowdTex) {
      this.crowdMat.map = makeCrowdTexture(p.crowdBase, this.currentStadium.seatPalette);
      this.crowdMat.needsUpdate = true;
    } else if (this.crowdMat && this.realCrowdTex) {
      this.crowdMat.emissiveIntensity = key === 'night' ? 0.34 : key === 'dusk' ? 0.22 : 0.08;
      this.crowdMat.needsUpdate = true;
    }
  }

  setPitchMarker(x, z, visible = true) {
    this.pitchMarker.visible = visible;
    this.pitchMarker.position.set(x, 0.045, z);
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
      z: THREE.MathUtils.clamp(pt.z, -1.5, 9.1)
    };
  }

  setUmpireSignal(kind = 'idle', dur = 2.2) {
    this.umpireSignal = kind;
    this.umpireTimer = dur;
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
        3.4 + (i >= 3 ? 2.5 : Math.random() * 1.6),
        (ballVel.z >= 0 ? 1 : -1) * (4.8 + Math.random() * 4.2)
      ),
      rot: new THREE.Vector3((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 14)
    }));
    this.camShake = Math.max(this.camShake, 0.36);
  }

  spawnFireworks(origin = new THREE.Vector3(0, 14, -40), count = 42) {
    const colors = [0xa3e635, 0xfacc15, 0x38bdf8, 0xf97316, 0xf43f5e];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 6, 6),
        new THREE.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true })
      );
      m.position.copy(origin);
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vel: new THREE.Vector3((Math.random() - 0.5) * 24, Math.random() * 16 + 4, (Math.random() - 0.5) * 24),
        life: 1.5 + Math.random() * 0.8
      });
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
    this.ball.rotation.x += 0.36;
    this.ball.rotation.z += 0.14;
    this.ballShadow.position.set(pos.x, 0.035, pos.z);
    const s = THREE.MathUtils.clamp(1.2 - pos.y * 0.05, 0.38, 1.25);
    this.ballShadow.scale.set(s, s, 1);
  }

  poseStriker(animType = 'idle', p = 0, leftHanded = false, stance = 'orthodox') {
    this.striker.root.scale.x = leftHanded ? -1 : 1;
    // Drive real 53-bone GLB human skeleton with natural cricket batting guard & bat swing!
    if (this.striker.realModel) {
      if (animType === 'run') {
        playRealAnim(this.striker, 'sprint', true, 1.15);
        return;
      }
      playRealAnim(this.striker, 'idle', true, 1.0);
      const b = this.striker.realBones;
      if (b) {
        const tap = Math.sin(this.time * 4.5) * 0.05;
        if (animType === 'idle') {
          if (b.upperR) { b.upperR.rotation.set(-0.48 + tap, -0.18, -0.25); }
          if (b.lowerR) { b.lowerR.rotation.set(-0.42, 0.1, 0); }
          if (b.upperL) { b.upperL.rotation.set(-0.55, 0.25, 0.22); }
          if (b.lowerL) { b.lowerL.rotation.set(-0.5, -0.15, 0); }
          if (b.spine) { b.spine.rotation.set(0.18, 0.08, 0); }
        } else {
          const e = Math.sin(Math.min(p, 1) * Math.PI * 0.9);
          if (animType === 'backlift') {
            if (b.upperR) b.upperR.rotation.set(-1.15, -0.1, -0.35);
            if (b.upperL) b.upperL.rotation.set(-0.95, 0.2, 0.2);
            if (b.spine) b.spine.rotation.set(0.18, 0.24, 0);
          } else if (animType === 'defend') {
            if (b.upperR) b.upperR.rotation.set(-0.65 - e * 0.45, -0.1, -0.18);
            if (b.upperL) b.upperL.rotation.set(-0.62 - e * 0.35, 0.15, 0.15);
            if (b.spine) b.spine.rotation.set(0.28 * e, -0.1 * e, 0);
          } else if (animType === 'drive') {
            if (b.upperR) b.upperR.rotation.set(-1.35 * e - 0.3, -0.25 * e, -0.2);
            if (b.upperL) b.upperL.rotation.set(-1.1 * e - 0.25, 0.25 * e, 0.18);
            if (b.spine) b.spine.rotation.set(0.16, -0.52 * e, 0);
          } else if (animType === 'loft' || animType === 'helicopter') {
            if (b.upperR) b.upperR.rotation.set(-1.95 * e - 0.3, -0.35 * e, -0.3);
            if (b.upperL) b.upperL.rotation.set(-1.65 * e - 0.25, 0.3 * e, 0.25);
            if (b.spine) b.spine.rotation.set(-0.12 * e, (animType === 'helicopter' ? -1.0 : -0.68) * e, 0);
          }
        }
      }
      return;
    }
    const { torso, armL, armR, batPivot, legL, legR, body } = this.striker;
    body.position.z = 0;
    if (animType === 'idle') {
      const breathe = Math.sin(this.time * 2.4) * 0.025;
      const tap = Math.sin(this.time * 4.8) * 0.05;
      const crouch = stance === 'aggressive' ? 0.28 : stance === 'tall' ? 0.1 : 0.19;
      const openRot = stance === 'aggressive' ? 0.22 : stance === 'power' ? -0.1 : 0.05;
      torso.rotation.set(crouch + breathe, openRot, 0);
      armL.rotation.set(-0.62 - (stance === 'power' ? 0.15 : 0), 0.18, 0.25);
      armR.rotation.set(-0.68 + tap - (stance === 'power' ? 0.18 : 0), -0.15, -0.18);
      batPivot.rotation.set((stance === 'power' ? 0.85 : 0.55) + tap, 0.1, 0);
      legL.rotation.set(0.08 + breathe * 0.5, 0, -0.09);
      legR.rotation.set(-0.08, 0, 0.09);
      return;
    }
    if (animType === 'run') {
      const s = Math.sin(this.time * 16);
      legL.rotation.set(s * 0.72, 0, 0); legR.rotation.set(-s * 0.72, 0, 0);
      armL.rotation.set(-s * 0.55, 0, 0.12); armR.rotation.set(s * 0.55, 0, -0.12);
      torso.rotation.set(0.32, 0, 0); batPivot.rotation.set(0.45, 0, 0);
      return;
    }
    if (animType === 'backlift') {
      torso.rotation.set(0.22, 0.22, 0);
      armL.rotation.set(-1.15, 0.3, 0.28);
      armR.rotation.set(-1.35, -0.1, -0.25);
      batPivot.rotation.set(1.15, 0.2, 0);
      return;
    }
    const e = Math.sin(Math.min(p, 1) * Math.PI * 0.9);
    // Athletic front-foot stride into the ball!
    body.position.z = -e * (animType === 'defend' ? 0.22 : animType === 'drive' ? 0.34 : 0.2);
    if (animType === 'defend') {
      torso.rotation.set(0.34, -0.12 * e, 0);
      armR.rotation.set(-0.9 - e * 0.4, 0.1, -0.1);
      armL.rotation.set(-0.85 - e * 0.3, 0.2, 0.12);
      batPivot.rotation.set(0.25 - e * 0.45, 0, 0);
      legL.rotation.set(-0.34 * e, 0, -0.08);
      legR.rotation.set(0.24 * e, 0, 0.08);
    } else if (animType === 'drive') {
      torso.rotation.set(0.25 - e * 0.1, -0.5 * e, 0);
      armR.rotation.set(-1.62 * e - 0.35, -0.22, -0.2);
      armL.rotation.set(-1.4 * e - 0.3, 0.24, 0.2);
      batPivot.rotation.set(0.82 - e * 1.48, 0, 0);
      legL.rotation.set(-0.46 * e, 0, -0.08);
      legR.rotation.set(0.32 * e, 0, 0.08);
    } else if (animType === 'loft') {
      torso.rotation.set(-0.22 * e + 0.18, -0.85 * e, 0);
      armR.rotation.set(-2.45 * e - 0.2, -0.28, -0.3);
      armL.rotation.set(-2.22 * e - 0.2, 0.32, 0.2);
      batPivot.rotation.set(0.95 - e * 1.65, 0.25, 0);
      legL.rotation.set(-0.3 * e, 0, -0.12);
      legR.rotation.set(0.26 * e, 0, 0.12);
    } else if (animType === 'helicopter') {
      torso.rotation.set(0.08, -1.3 * e, 0.12 * e);
      armR.rotation.set(-1.9 * e - 0.4, -0.58 * e, -0.45);
      armL.rotation.set(-1.7 * e - 0.4, 0.38, 0.25);
      batPivot.rotation.set(0.7, 0.7 * e, -1.18 * e);
    }
  }

  celebrateBowler() {
    if (this.bowler.realModel) {
      playRealAnim(this.bowler, 'celebrate', false, 1.0);
    }
  }

  resetAllFieldersIdle() {
    for (const f of this.fielders) {
      if (f.realModel && f.diveTimer <= 0) {
        playRealAnim(f, 'idle', true, 1.0);
      }
    }
  }

  // Explicitly reset non-striker to calm upright standing backing-up stance (never frozen mid-sprint!)
  resetNonStrikerIdle() {
    this.nonStriker.root.position.set(-1.15, 0, BOWLER_STUMP_Z + 1.0);
    this.nonStriker.root.rotation.y = 0;
    if (this.nonStriker.realModel) {
      playRealAnim(this.nonStriker, 'idle', true, 1.0);
      if (this.nonStriker.realBat) {
        this.nonStriker.realBat.position.set(0.0, -0.03, 0.02);
        this.nonStriker.realBat.rotation.set(0.12, 0, -0.08);
      }
      const b = this.nonStriker.realBones;
      if (b) {
        if (b.upperR) b.upperR.rotation.set(0.08, 0, -0.08);
        if (b.upperL) b.upperL.rotation.set(0.08, 0, 0.08);
        if (b.spine) b.spine.rotation.set(0.06, 0, 0);
      }
    } else {
      const { legL, legR, armL, armR, torso, batPivot } = this.nonStriker;
      legL.rotation.set(0, 0, 0); legR.rotation.set(0, 0, 0);
      armL.rotation.set(0.08, 0, 0.12); armR.rotation.set(0.08, 0, -0.12);
      torso.rotation.set(0.08, 0, 0);
      if (batPivot) batPivot.rotation.set(0.15, 0, 0);
    }
  }

  // Visually sprint BOTH striker & non-striker between creases (+8.8 <-> -8.8)!
  updateRunners(runProgress, completedRuns, isSprinting, leftHanded = false) {
    const startEnd = completedRuns % 2 === 0 ? STRIKER_STUMP_Z - 1.05 : BOWLER_STUMP_Z + 1.05;
    const targetEnd = -startEnd;
    const zS = THREE.MathUtils.lerp(startEnd, targetEnd, runProgress);
    const zNS = THREE.MathUtils.lerp(targetEnd, startEnd, runProgress);

    this.striker.root.position.set(leftHanded ? 0.92 : -0.92, 0, zS);
    this.nonStriker.root.position.set(leftHanded ? -0.92 : 0.92, 0, zNS);
    this.striker.root.rotation.y = targetEnd < startEnd ? Math.PI : 0;
    this.nonStriker.root.rotation.y = targetEnd < startEnd ? 0 : Math.PI;

    if (this.striker.realModel) {
      playRealAnim(this.striker, isSprinting ? 'sprint' : 'idle', true, 1.25);
    }
    if (this.nonStriker.realModel) {
      playRealAnim(this.nonStriker, isSprinting ? 'sprint' : 'idle', true, 1.25);
    }

    const animateRunner = (rig) => {
      if (isSprinting) {
        const s = Math.sin(this.time * 18);
        rig.legL.rotation.set(s * 0.85, 0, 0);
        rig.legR.rotation.set(-s * 0.85, 0, 0);
        rig.armL.rotation.set(-s * 0.65, 0, 0.12);
        rig.armR.rotation.set(s * 0.65, 0, -0.12);
        rig.torso.rotation.set(0.34, 0, 0);
        if (rig.batPivot) rig.batPivot.rotation.set(0.35, 0, 0);
      } else {
        rig.legL.rotation.set(0, 0, 0);
        rig.legR.rotation.set(0, 0, 0);
        rig.torso.rotation.set(0.14, 0, 0);
      }
    };
    animateRunner(this.striker);
    animateRunner(this.nonStriker);
  }

  poseBowler(runPhase = 0, bowling = false) {
    if (this.bowler.realModel) {
      if (!bowling) {
        playRealAnim(this.bowler, 'idle', true, 1.0);
        this.bowler.realModel.position.y = 0;
        if (this.bowler.realBones?.upperR) this.bowler.realBones.upperR.rotation.set(0.08, 0, -0.08);
        if (this.bowler.realBones?.upperL) this.bowler.realBones.upperL.rotation.set(0.08, 0, 0.08);
        return;
      }
      playRealAnim(this.bowler, runPhase > 0.35 ? 'sprint' : 'jog', true, 1.25);
      if (runPhase > 0.72) {
        const ap = (runPhase - 0.72) / 0.28;
        this.bowler.realModel.position.y = Math.sin(ap * Math.PI) * 0.36;
        if (this.bowler.realBones?.upperR) this.bowler.realBones.upperR.rotation.x = -ap * Math.PI * 1.9;
      } else {
        this.bowler.realModel.position.y = 0;
      }
      return;
    }
    const { legL, legR, armL, armR, torso, body } = this.bowler;
    if (!bowling) {
      body.position.y = 0;
      legL.rotation.set(0, 0, 0); legR.rotation.set(0, 0, 0);
      armL.rotation.set(0.15, 0, 0.15); armR.rotation.set(0.15, 0, -0.15);
      torso.rotation.set(0.05, 0, 0);
      return;
    }
    const s = Math.sin(this.time * 16);
    legL.rotation.set(s * 0.72, 0, 0);
    legR.rotation.set(-s * 0.72, 0, 0);
    torso.rotation.set(0.24, 0, 0);
    if (runPhase > 0.72) {
      // Athletic gather leap + windmill release!
      const ap = (runPhase - 0.72) / 0.28;
      body.position.y = Math.sin(ap * Math.PI) * 0.42;
      armR.rotation.set(-ap * Math.PI * 1.9, 0, -0.12);
      armL.rotation.set(-0.9 + ap * 0.72, 0, 0.28);
    } else {
      body.position.y = 0;
      armL.rotation.set(-s * 0.55, 0, 0.15);
      armR.rotation.set(s * 0.55, 0, -0.15);
    }
  }

  // Sparkling crowd camera flashes along the 3-tier stands on 4s / 6s / Wickets!
  spawnCrowdFlashes(count = 28) {
    const R = this.boundaryR + 10;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 5, 5),
        new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? '#facc15' : '#ffffff', transparent: true, opacity: 1 })
      );
      m.position.set(Math.cos(ang) * R, 4 + Math.random() * 18, Math.sin(ang) * R);
      this.scene.add(m);
      this.particles.push({ mesh: m, vel: new THREE.Vector3(0, 0.8, 0), life: 0.4 + Math.random() * 0.85 });
    }
  }

  updateCamera(dt, mode, focusPos = null, ballInFlight = false, isHit = false, isReplay = false) {
    if (isReplay && focusPos) {
      const a = this.time * 0.9;
      this.camPosGoal.set(focusPos.x + Math.sin(a) * 14, Math.max(4.2, focusPos.y + 5.5), focusPos.z + Math.cos(a) * 14);
      this.camTarget.copy(focusPos);
    } else if (isHit && focusPos) {
      const dist = Math.hypot(focusPos.x, focusPos.z);
      const lift = THREE.MathUtils.clamp(focusPos.y * 0.55 + dist * 0.14, 4.5, 22);
      this.camPosGoal.set(focusPos.x * 0.35 + 1.8, lift, Math.max(15, focusPos.z * 0.4 + 21));
      this.camTarget.lerp(focusPos, 0.28);
    } else if (mode === 'orbit') {
      const a = this.time * 0.14;
      this.camPosGoal.set(Math.sin(a) * 44, 14.5, Math.cos(a) * 44);
      this.camTarget.set(0, 2.2, 0);
    } else if (mode === 'crowd') {
      // Dynamic broadcast crowd celebration pan across packed 3-tier stands!
      const a = Math.sin(this.time * 0.55) * 0.75;
      this.camPosGoal.set(Math.sin(a) * 18, 9.5, 20);
      this.camTarget.set(Math.sin(a) * 42, 11.5, -(this.boundaryR + 8));
    } else if (mode === 'commbox') {
      // Elevated Commentary / Press Box panoramic stadium establishing shot!
      this.camPosGoal.set(-28, 22, this.boundaryR - 2);
      this.camTarget.set(0, 2.5, -6);
    } else if (mode === 'stump') {
      this.camPosGoal.set(0.05, 0.78, STRIKER_STUMP_Z + 1.45);
      this.camTarget.set(0, 0.9, -2.5);
    } else if (mode === 'birdseye') {
      this.camPosGoal.set(0, 48, 22);
      this.camTarget.set(0, 0, 0);
    } else if (mode === 'broadcast') {
      this.camPosGoal.set(2.3, 7.2, -23.5);
      this.camTarget.set(0, 1.3, 6.2);
    } else if (mode === 'pro') {
      this.camPosGoal.set(-1.15, 2.28, 14.1);
      this.camTarget.set(0.1, 1.15, -4.5);
    } else if (mode === 'bowling') {
      this.camPosGoal.set(1.4, 4.2, -18.2);
      this.camTarget.set(0, 0.65, 5.8);
    } else {
      this.camPosGoal.set(0.24, 2.65, 16.0);
      this.camTarget.set(0, 1.15, -4.5);
    }

    this.camera.position.lerp(this.camPosGoal, Math.min(1, dt * (ballInFlight ? 5.0 : 5.4)));
    if (this.camShake > 0.005) {
      this.camera.position.x += (Math.random() - 0.5) * this.camShake;
      this.camera.position.y += (Math.random() - 0.5) * this.camShake;
      this.camShake *= Math.pow(0.06, dt);
    }
    this.camera.lookAt(this.camTarget);
  }

  stepEffects(dt) {
    this.time += dt;
    if (this.bannerTex) this.bannerTex.offset.x += dt * 0.036;

    // Step AnimationMixer for ALL 13 real 53-bone CC0 human athletes!
    if (this.striker.mixer) this.striker.mixer.update(dt);
    if (this.nonStriker.mixer) this.nonStriker.mixer.update(dt);
    if (this.bowler.mixer) this.bowler.mixer.update(dt);
    if (this.keeper.mixer) this.keeper.mixer.update(dt);
    if (this.umpire.mixer) this.umpire.mixer.update(dt);
    for (const f of this.fielders) { if (f.mixer) f.mixer.update(dt); }

    // Gentle keeper crouch bob & non-striker backing up idle
    this.keeper.torso.rotation.x = 0.34 + Math.sin(this.time * 4) * 0.03;
    this.keeper.legL.rotation.x = -0.25;
    this.keeper.legR.rotation.x = -0.25;

    // Animate diving fielders smoothly back upright + subtle ready crouch bounce!
    for (let idx = 0; idx < this.fielders.length; idx++) {
      const f = this.fielders[idx];
      if (f.diveTimer > 0) {
        f.diveTimer -= dt;
        const p = Math.max(0, f.diveTimer / 0.72);
        f.body.rotation.z = f.diveSide * Math.sin(p * Math.PI) * 1.18;
        f.body.position.y = Math.sin(p * Math.PI) * -0.35;
        f.armR.rotation.set(-1.5 * p, 0, -0.8 * p);
      } else {
        f.body.rotation.z = 0;
        const bob = Math.sin(this.time * 3.1 + idx * 0.9) * 0.022;
        f.body.position.y = bob;
        f.torso.rotation.x = 0.14 + Math.abs(bob) * 1.2;
      }
    }

    // Fluttering stadium flags
    for (const fl of this.flags) {
      fl.rotation.y = Math.sin(this.time * 3.2 + fl.userData.phase) * 0.28;
    }

    // Umpire signal animations
    if (this.umpireTimer > 0) {
      this.umpireTimer -= dt;
      if (this.umpireTimer <= 0) this.umpireSignal = 'idle';
    }
    const u = this.umpire;
    if (this.umpireSignal === 'six') {
      u.armL.rotation.set(-3.0, 0, -0.1);
      u.armR.rotation.set(-3.0, 0, 0.1);
    } else if (this.umpireSignal === 'out') {
      u.armR.rotation.set(-2.95, 0, 0.12);
      u.armL.rotation.set(0.1, 0, 0.15);
    } else if (this.umpireSignal === 'four') {
      u.armR.rotation.set(-1.55, 0, Math.sin(this.time * 12) * 0.45);
      u.armL.rotation.set(0.1, 0, 0.15);
    } else if (this.umpireSignal === 'wide') {
      u.armL.rotation.set(0, 0, -1.5);
      u.armR.rotation.set(0, 0, 1.5);
    } else {
      u.armL.rotation.set(0.12, 0, 0.16);
      u.armR.rotation.set(0.12, 0, -0.16);
    }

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

// Helper to draw live TV-style field radar + shot aim arrow
export function drawFieldRadar(ctx, size, fieldPositions, boundaryR, aimDeg) {
  const cx = size / 2;
  const cy = size / 2;
  const rad = size * 0.44;
  ctx.clearRect(0, 0, size, size);

  // Turf circle
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 83, 45, 0.85)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.75)';
  ctx.stroke();

  // 30-yard circle
  ctx.beginPath();
  ctx.arc(cx, cy, rad * (27.5 / boundaryR), 0, Math.PI * 2);
  ctx.setLineDash([3, 3]);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.setLineDash([]);

  // Pitch strip
  ctx.fillStyle = '#dfc393';
  ctx.fillRect(cx - 2.5, cy - 11, 5, 22);

  // Aim direction ray
  const aRad = (aimDeg * Math.PI) / 180;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 5);
  ctx.lineTo(cx + Math.sin(aRad) * (rad * 0.94), cy - Math.cos(aRad) * (rad * 0.94));
  ctx.strokeStyle = '#a3e635';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Fielders (red/gold dots)
  fieldPositions.forEach(([fx, fz]) => {
    const px = cx + (fx / boundaryR) * rad;
    const py = cy + (fz / boundaryR) * rad;
    ctx.beginPath();
    ctx.arc(px, py, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = '#facc15';
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1;
    ctx.stroke();
  });
}

// Wagon wheel canvas for match summary
export function drawWagonWheel(ctx, size, shots) {
  const cx = size / 2;
  const cy = size / 2;
  const rad = size * 0.44;
  ctx.clearRect(0, 0, size, size);

  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.fillStyle = '#0d2b1b';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#d6b685';
  ctx.fillRect(cx - 2, cy - 9, 4, 18);

  shots.forEach((s) => {
    const rNorm = Math.min(1, s.dist / 68);
    const a = (s.angle * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 4);
    ctx.lineTo(cx + Math.sin(a) * rad * rNorm, cy - Math.cos(a) * rad * rNorm);
    ctx.strokeStyle = s.runs === 6 ? '#facc15' : s.runs === 4 ? '#a3e635' : s.runs > 0 ? '#38bdf8' : 'rgba(255,255,255,0.22)';
    ctx.lineWidth = s.runs >= 4 ? 2.4 : 1.4;
    ctx.stroke();
  });
}

// Broadcast Hawk-Eye Pitch Map (where balls bounced!)
export function drawHawkEyePitch(ctx, w, h, balls) {
  ctx.clearRect(0, 0, w, h);
  // Clay pitch background
  ctx.fillStyle = '#c8a672';
  ctx.fillRect(0, 0, w, h);
  // Zone bands (Yorker / Full / Good / Short)
  ctx.fillStyle = 'rgba(34,197,94,0.22)'; ctx.fillRect(0, h * 0.72, w, h * 0.28);
  ctx.fillStyle = 'rgba(250,204,21,0.18)'; ctx.fillRect(0, h * 0.40, w, h * 0.32);
  ctx.fillStyle = 'rgba(239,68,68,0.18)'; ctx.fillRect(0, 0, w, h * 0.40);
  // Crease lines
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, h * 0.88); ctx.lineTo(w, h * 0.88); ctx.stroke();
  // Stumps
  ctx.fillStyle = '#f8fafc';
  [-12, 0, 12].forEach((ox) => ctx.fillRect(w / 2 + ox - 2, h * 0.91, 4, h * 0.08));

  balls.forEach((b) => {
    const px = w / 2 + (b.bx / 1.4) * (w * 0.42);
    const py = Math.max(8, Math.min(h - 10, ((b.bz + 1.5) / 11.2) * h));
    ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fillStyle = b.out === 'W' ? '#ef4444' : b.runs >= 4 ? '#facc15' : b.runs > 0 ? '#38bdf8' : '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.5; ctx.stroke();
  });
}

// Broadcast Beehive (crossing height & line at stumps!)
export function drawHawkEyeBeehive(ctx, w, h, balls) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#081426'; ctx.fillRect(0, 0, w, h);
  // Stumps frame
  ctx.strokeStyle = 'rgba(250,204,21,0.75)'; ctx.lineWidth = 3;
  [-18, 0, 18].forEach((ox) => {
    ctx.beginPath(); ctx.moveTo(w / 2 + ox, h - 10); ctx.lineTo(w / 2 + ox, h * 0.42); ctx.stroke();
  });
  ctx.beginPath(); ctx.moveTo(w / 2 - 20, h * 0.42); ctx.lineTo(w / 2 + 20, h * 0.42); ctx.stroke();

  balls.forEach((b) => {
    const px = w / 2 + (b.bx / 1.2) * (w * 0.44);
    const py = h - 10 - Math.min(1.4, b.hy || 0.55) * (h * 0.65);
    ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = b.out === 'W' ? '#ef4444' : b.runs >= 4 ? '#a3e635' : '#38bdf8';
    ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.2; ctx.stroke();
  });
}

// Partnership dual-contribution circle ring!
export function drawPartnershipRing(ctx, size, p1Runs, p2Runs) {
  const cx = size / 2, cy = size / 2, r = size * 0.39;
  const total = Math.max(1, p1Runs + p2Runs);
  const frac1 = p1Runs / total;
  ctx.clearRect(0, 0, size, size);
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + frac1 * Math.PI * 2);
  ctx.strokeStyle = '#a3e635'; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2 + frac1 * Math.PI * 2, Math.PI * 1.5);
  ctx.strokeStyle = '#38bdf8'; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '900 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(p1Runs + p2Runs), cx, cy);
}
