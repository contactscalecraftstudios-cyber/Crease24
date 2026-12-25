// Real 53-Bone CC0 Human Athlete Loader (MakeHuman/MPFB derivative, CC0 1.0 Public Domain)
// Upgraded v9.0: Vivid broadcast team kits (fixed dark texture multiply!), fitted white
// cricket batting pads on calf bones, proper cricket helmet, natural athletic guard & bat grip!

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';

const loader = new GLTFLoader();

async function exists(url) {
  try {
    const r = await fetch(url, { method: 'HEAD' });
    return r.ok;
  } catch {
    return false;
  }
}

function fitToHeight(obj, targetHeight = 1.82) {
  const box = new THREE.Box3().setFromObject(obj);
  const size = new THREE.Vector3();
  box.getSize(size);
  if (size.y > 0.01) obj.scale.setScalar(targetHeight / size.y);
  const box2 = new THREE.Box3().setFromObject(obj);
  obj.position.y -= box2.min.y;
}

function findBone(root, name) {
  let found = null;
  root.traverse((n) => {
    if (!found && n.name === name) found = n;
  });
  return found;
}

// Sculpted English willow bat mounted cleanly into batter's right hand bone
// isNonStriker: hangs naturally vertically down toward the pitch instead of sticking out sideways!
function createBoneBat(isNonStriker = false) {
  const bat = new THREE.Group();
  const grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.019, 0.28, 10),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.72 })
  );
  grip.position.y = -0.10;
  bat.add(grip);

  const bladeMat = new THREE.MeshStandardMaterial({ color: '#f3d9a4', roughness: 0.36 });
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.62, 0.044), bladeMat);
  blade.position.y = -0.54;
  blade.castShadow = true;
  bat.add(blade);

  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.56, 0.058), bladeMat);
  spine.position.set(0, -0.55, -0.016);
  bat.add(spine);

  const sticker = new THREE.Mesh(
    new THREE.BoxGeometry(0.098, 0.22, 0.048),
    new THREE.MeshStandardMaterial({ color: '#a3e635', emissive: '#65a30d', emissiveIntensity: 0.18, roughness: 0.32 })
  );
  sticker.position.y = -0.49;
  bat.add(sticker);

  if (isNonStriker) {
    bat.position.set(0.0, -0.03, 0.02);
    bat.rotation.set(0.12, 0, -0.08); // Rests straight down beside thigh/boot
  } else {
    bat.position.set(0.02, 0.01, 0.04);
    bat.rotation.set(Math.PI * 0.42, 0.1, -0.12);
  }
  return bat;
}

// Sculpted white/team cricket batting pads with 3 knee rolls mounted to calf bones!
function createBattingPad(colorHex = '#f8fafc') {
  const pad = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.42, emissive: colorHex, emissiveIntensity: 0.06 });
  const main = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.32, 6, 10), mat);
  main.scale.set(1.02, 1.0, 0.62);
  main.position.set(0, 0.16, 0.062);
  pad.add(main);
  [0.24, 0.29, 0.34].forEach((ry) => {
    const roll = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.03, 0.045), mat);
    roll.position.set(0, ry, 0.088);
    pad.add(roll);
  });
  pad.userData.padMat = mat;
  return pad;
}

function createBoneHelmet(colorHex = '#1e3a8a') {
  const grp = new THREE.Group();
  const helmMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.24, metalness: 0.26 });
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(0.132, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.65),
    helmMat
  );
  shell.position.set(0, 0.098, -0.008);
  shell.rotation.x = -0.15;
  grp.add(shell);

  const peak = new THREE.Mesh(new THREE.BoxGeometry(0.148, 0.018, 0.105), helmMat);
  peak.position.set(0, 0.122, 0.115);
  grp.add(peak);

  const grilleMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.85, roughness: 0.18 });
  [0.068, 0.04, 0.014].forEach((gy) => {
    const bar = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.0048, 6, 16, Math.PI * 0.72), grilleMat);
    bar.rotation.x = Math.PI / 2;
    bar.rotation.z = Math.PI * 0.14;
    bar.position.set(0, gy, 0.032);
    grp.add(bar);
  });
  grp.userData.helmMat = helmMat;
  return grp;
}

function cloneMaterials(root) {
  const kit = {};
  root.traverse((n) => {
    if (!n.isMesh || !n.material) return;
    n.castShadow = true;
    n.receiveShadow = true;
    const mat = n.material.clone();
    // Preserve authentic cloth weave/normalMap, brighten skin slightly under floodlights!
    if (mat.name === 'skin') {
      mat.roughness = 0.56;
      mat.metalness = 0.0;
    }
    n.material = mat;
    if (/^kit_|^socks_solid|^skin/.test(mat.name || '')) {
      if (!kit[mat.name]) kit[mat.name] = [];
      kit[mat.name].push(mat);
    }
  });
  return kit;
}

// Clear dark baked jersey albedo when recoloring so team colors pop like a real TV broadcast!
export function applyRealTeamPalette(rig, team, whites = false) {
  if (!rig || !rig.realKit) return;
  const setKitColor = (name, hex, emissiveInt = 0.16) => {
    (rig.realKit[name] || []).forEach((m) => {
      m.map = null; // Prevents dark football jersey texture from turning India blue into black!
      m.color.set(hex);
      m.emissive.set(hex);
      m.emissiveIntensity = emissiveInt;
      m.roughness = 0.62;
      m.metalness = 0.04;
      m.needsUpdate = true;
    });
  };
  if (whites) {
    setKitColor('kit_shirt', '#f8fafc', 0.14);
    setKitColor('kit_shorts', '#f1f5f9', 0.12);
    setKitColor('kit_collar', team.jersey, 0.18);
    setKitColor('kit_trim', team.jersey, 0.18);
    setKitColor('socks_solid', '#f8fafc', 0.12);
  } else {
    setKitColor('kit_shirt', team.jersey, 0.22);
    setKitColor('kit_shorts', team.pants, 0.18);
    setKitColor('kit_collar', team.accent, 0.24);
    setKitColor('kit_trim', team.accent, 0.24);
    // Match socks to trousers so players read cleanly as full-kit cricketers!
    setKitColor('socks_solid', team.pants, 0.16);
  }
  if (rig.realHelmet?.userData.helmMat) {
    rig.realHelmet.userData.helmMat.color.set(team.helmet);
  }
  (rig.realPads || []).forEach((p) => {
    if (p.userData.padMat) {
      const col = whites ? '#f8fafc' : (team.pads || '#f8fafc');
      p.userData.padMat.color.set(col);
      p.userData.padMat.emissive.set(col);
    }
  });
}

export function playRealAnim(rig, clipName, loop = true, speed = 1.0) {
  if (!rig || !rig.mixer || !rig.actions) return;
  const next = rig.actions[clipName] || rig.actions.idle;
  if (!next || rig.curAction === next) {
    if (rig.curAction) rig.curAction.timeScale = speed;
    return;
  }
  next.reset();
  next.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
  next.clampWhenFinished = !loop;
  next.timeScale = speed;
  if (rig.curAction) rig.curAction.crossFadeTo(next, 0.16, false);
  next.play();
  rig.curAction = next;
}

function attachHumanToRig(rig, baseGltf, { height = 1.82, isBatter = false, isNonStriker = false, isKeeper = false, team = null, whites = false, skinHex = null } = {}) {
  const model = cloneSkinned(baseGltf.scene);
  fitToHeight(model, height);
  const realKit = cloneMaterials(model);

  const bones = {
    spine: findBone(model, 'spine_02'),
    upperR: findBone(model, 'upperarm_r'),
    lowerR: findBone(model, 'lowerarm_r'),
    upperL: findBone(model, 'upperarm_l'),
    lowerL: findBone(model, 'lowerarm_l'),
    handR: findBone(model, 'hand_r'),
    calfL: findBone(model, 'calf_l'),
    calfR: findBone(model, 'calf_r'),
    head: findBone(model, 'head')
  };

  let realBat = null;
  let realHelmet = null;
  const realPads = [];

  if (isBatter && bones.handR) {
    realBat = createBoneBat(isNonStriker);
    bones.handR.add(realBat);
  }
  if (isBatter && bones.head) {
    realHelmet = createBoneHelmet(team?.helmet || '#1e3a8a');
    bones.head.add(realHelmet);
  }
  if (isBatter || isKeeper) {
    if (bones.calfL) { const p = createBattingPad(team?.pads || '#f8fafc'); bones.calfL.add(p); realPads.push(p); }
    if (bones.calfR) { const p = createBattingPad(team?.pads || '#f8fafc'); bones.calfR.add(p); realPads.push(p); }
  }

  rig.body.visible = false;
  if (rig.realModel) rig.root.remove(rig.realModel);
  rig.realModel = model;
  rig.realKit = realKit;
  rig.realBones = bones;
  rig.realBat = realBat;
  rig.realHelmet = realHelmet;
  rig.realPads = realPads;
  rig.isNonStriker = isNonStriker;
  rig.root.add(model);

  if (skinHex && realKit.skin) {
    realKit.skin.forEach((m) => { m.color.set(skinHex); m.needsUpdate = true; });
  }

  if (baseGltf.animations?.length) {
    const mixer = new THREE.AnimationMixer(model);
    const actions = {};
    baseGltf.animations.forEach((clip) => { actions[clip.name] = mixer.clipAction(clip); });
    rig.mixer = mixer;
    rig.actions = actions;
    rig.curAction = null;
    playRealAnim(rig, 'idle', true, 1.0);
  }
  if (team) applyRealTeamPalette(rig, team, whites);
}

export function applyRealSkinTone(rig, skinHex) {
  if (!rig?.realKit?.skin || !skinHex) return;
  rig.realKit.skin.forEach((m) => { m.color.set(skinHex); m.needsUpdate = true; });
}

export async function tryLoadBundledRealModels(scene3d, batTeam, bowlTeam, whites = false) {
  const loaded = [];
  const hasHigh = await exists('./assets/models/player-high.glb');
  const hasMatch = await exists('./assets/models/player-match.glb');

  if (hasHigh || hasMatch) {
    try {
      const highGltf = await loader.loadAsync(hasHigh ? './assets/models/player-high.glb' : './assets/models/player-match.glb');
      const matchGltf = hasMatch ? await loader.loadAsync('./assets/models/player-match.glb') : highGltf;

      const skins = ['#c68d64', '#b47a52', '#e5b996', '#8d5d3b', '#d9a47a', '#643f26', '#ecc2a0', '#ba8259', '#9f6b47'];
      attachHumanToRig(scene3d.striker, highGltf, { height: 1.82, isBatter: true, isNonStriker: false, team: batTeam, whites, skinHex: skins[0] });
      attachHumanToRig(scene3d.nonStriker, matchGltf, { height: 1.80, isBatter: true, isNonStriker: true, team: batTeam, whites, skinHex: skins[1] });
      attachHumanToRig(scene3d.bowler, highGltf, { height: 1.88, isBatter: false, team: bowlTeam, whites, skinHex: skins[2] });
      attachHumanToRig(scene3d.keeper, matchGltf, { height: 1.78, isBatter: false, isKeeper: true, team: bowlTeam, whites, skinHex: skins[3] });
      scene3d.fielders.forEach((f, idx) => {
        attachHumanToRig(f, matchGltf, { height: 1.74 + (idx % 4) * 0.045, isBatter: false, team: bowlTeam, whites, skinHex: skins[idx % skins.length] });
      });
      attachHumanToRig(scene3d.umpire, matchGltf, {
        height: 1.80, isBatter: false,
        team: { jersey: '#f8fafc', pants: '#0f172a', accent: '#0f172a', helmet: '#f8fafc' },
        whites: false, skinHex: '#a67048'
      });
      scene3d.hasRealHumans = true;
      loaded.push('13× CC0 53-bone real human athletes');
    } catch (e) {
      console.warn('Real GLB athlete load failed:', e);
    }
  }

  if (await exists('./assets/models/stadium.glb')) {
    try {
      const gltf = await loader.loadAsync('./assets/models/stadium.glb');
      scene3d.realStadium = gltf.scene;
      scene3d.scene.add(gltf.scene);
      loaded.push('stadium.glb');
    } catch {}
  }
  return loaded;
}

export function loadLocalGlbFile(file, slot, scene3d) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    loader.load(
      url,
      (gltf) => {
        if (slot === 'batter') attachHumanToRig(scene3d.striker, gltf, { height: 1.82, isBatter: true });
        else if (slot === 'bowler') attachHumanToRig(scene3d.bowler, gltf, { height: 1.86, isBatter: false });
        else if (slot === 'stadium') {
          if (scene3d.realStadium) scene3d.scene.remove(scene3d.realStadium);
          scene3d.realStadium = gltf.scene;
          scene3d.scene.add(gltf.scene);
        }
        URL.revokeObjectURL(url);
        resolve(gltf.animations?.length || 0);
      },
      undefined,
      (err) => { URL.revokeObjectURL(url); reject(err); }
    );
  });
}
