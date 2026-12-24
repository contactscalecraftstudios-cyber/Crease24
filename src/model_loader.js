// Real 53-Bone CC0 Human Athlete Loader (MakeHuman/MPFB derivative, CC0 1.0 Public Domain)
// Replaces ALL procedural figures (batters, bowler, keeper, umpire, 9 fielders)
// with real rigged anatomical humans + embedded PBR textures + 15 skeletal animations!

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

// Create a crisp English willow cricket bat to mount straight onto hand_r bone!
function createBoneBat() {
  const bat = new THREE.Group();
  const grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.019, 0.02, 0.28, 10),
    new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.78 })
  );
  grip.position.y = -0.11;
  bat.add(grip);

  const bladeMat = new THREE.MeshStandardMaterial({ color: '#ecd09b', roughness: 0.42 });
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.112, 0.60, 0.042), bladeMat);
  blade.position.y = -0.54;
  blade.castShadow = true;
  bat.add(blade);

  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.54, 0.056), bladeMat);
  spine.position.set(0, -0.55, -0.016);
  bat.add(spine);

  const sticker = new THREE.Mesh(
    new THREE.BoxGeometry(0.094, 0.22, 0.046),
    new THREE.MeshStandardMaterial({ color: '#a3e635', roughness: 0.35 })
  );
  sticker.position.y = -0.49;
  bat.add(sticker);

  // Align grip cleanly along hand axis
  bat.position.set(0.02, -0.02, 0.04);
  bat.rotation.set(Math.PI * 0.48, 0, 0.15);
  return bat;
}

function createBoneHelmet(colorHex = '#172554') {
  const grp = new THREE.Group();
  const helmMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.26, metalness: 0.28 });
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(0.132, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.64),
    helmMat
  );
  shell.position.set(0, 0.095, -0.005);
  shell.rotation.x = -0.14;
  grp.add(shell);

  const peak = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.018, 0.11), helmMat);
  peak.position.set(0, 0.125, 0.115);
  grp.add(peak);

  const grilleMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.2 });
  [0.065, 0.038, 0.012].forEach((gy) => {
    const bar = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.0045, 6, 16, Math.PI * 0.72), grilleMat);
    bar.rotation.x = Math.PI / 2;
    bar.rotation.z = Math.PI * 0.14;
    bar.position.set(0, gy, 0.032);
    grp.add(bar);
  });
  grp.userData.helmMat = helmMat;
  return grp;
}

// Clone materials per rig so each team wears its own kit color!
function cloneMaterials(root) {
  const kit = {};
  root.traverse((n) => {
    if (!n.isMesh || !n.material) return;
    n.castShadow = true;
    n.receiveShadow = true;
    const mat = n.material.clone();
    n.material = mat;
    if (/^kit_|^socks_solid|^skin/.test(mat.name || '')) {
      if (!kit[mat.name]) kit[mat.name] = [];
      kit[mat.name].push(mat);
    }
  });
  return kit;
}

export function applyRealTeamPalette(rig, team, whites = false) {
  if (!rig || !rig.realKit) return;
  const setColor = (name, hex) => {
    (rig.realKit[name] || []).forEach((m) => {
      m.color.set(hex);
      // Clear shirt atlas texture tinting conflict by softening map when switching to stark whites
      m.needsUpdate = true;
    });
  };
  if (whites) {
    setColor('kit_shirt', '#f8fafc');
    setColor('kit_shorts', '#f1f5f9');
    setColor('kit_collar', team.jersey);
    setColor('kit_trim', team.jersey);
    setColor('socks_solid', '#f8fafc');
  } else {
    setColor('kit_shirt', team.jersey);
    setColor('kit_shorts', team.pants);
    setColor('kit_collar', team.accent);
    setColor('kit_trim', team.accent);
    setColor('socks_solid', team.jersey);
  }
  if (rig.realHelmet && rig.realHelmet.userData.helmMat) {
    rig.realHelmet.userData.helmMat.color.set(team.helmet);
  }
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

function attachHumanToRig(rig, baseGltf, { height = 1.82, isBatter = false, team = null, whites = false } = {}) {
  const model = cloneSkinned(baseGltf.scene);
  fitToHeight(model, height);
  const realKit = cloneMaterials(model);

  // Cache skeleton bones for procedural bat-swing & bowling arm overlay!
  const bones = {
    spine: findBone(model, 'spine_02'),
    upperR: findBone(model, 'upperarm_r'),
    lowerR: findBone(model, 'lowerarm_r'),
    upperL: findBone(model, 'upperarm_l'),
    lowerL: findBone(model, 'lowerarm_l'),
    handR: findBone(model, 'hand_r'),
    head: findBone(model, 'head')
  };

  let realBat = null;
  let realHelmet = null;
  if (isBatter && bones.handR) {
    realBat = createBoneBat();
    bones.handR.add(realBat);
  }
  if (isBatter && bones.head) {
    realHelmet = createBoneHelmet(team?.helmet || '#172554');
    bones.head.add(realHelmet);
  }

  // Hide procedural mannequin completely!
  rig.body.visible = false;
  if (rig.realModel) rig.root.remove(rig.realModel);
  rig.realModel = model;
  rig.realKit = realKit;
  rig.realBones = bones;
  rig.realBat = realBat;
  rig.realHelmet = realHelmet;
  rig.root.add(model);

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

export async function tryLoadBundledRealModels(scene3d, batTeam, bowlTeam, whites = false) {
  const loaded = [];
  const hasHigh = await exists('./assets/models/player-high.glb');
  const hasMatch = await exists('./assets/models/player-match.glb');

  if (hasHigh || hasMatch) {
    try {
      const highGltf = await loader.loadAsync(hasHigh ? './assets/models/player-high.glb' : './assets/models/player-match.glb');
      const matchGltf = hasMatch ? await loader.loadAsync('./assets/models/player-match.glb') : highGltf;

      // Replace ALL 13 players with real 53-bone human athletes!
      attachHumanToRig(scene3d.striker, highGltf, { height: 1.82, isBatter: true, team: batTeam, whites });
      attachHumanToRig(scene3d.nonStriker, matchGltf, { height: 1.80, isBatter: true, team: batTeam, whites });
      attachHumanToRig(scene3d.bowler, highGltf, { height: 1.88, isBatter: false, team: bowlTeam, whites });
      attachHumanToRig(scene3d.keeper, matchGltf, { height: 1.78, isBatter: false, team: bowlTeam, whites });
      scene3d.fielders.forEach((f, idx) => {
        attachHumanToRig(f, matchGltf, { height: 1.76 + (idx % 3) * 0.04, isBatter: false, team: bowlTeam, whites });
      });
      attachHumanToRig(scene3d.umpire, matchGltf, {
        height: 1.80, isBatter: false,
        team: { jersey: '#f1f5f9', pants: '#0f172a', accent: '#0f172a', helmet: '#f8fafc' },
        whites: false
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
