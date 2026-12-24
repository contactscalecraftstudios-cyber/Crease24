// Optional Real 3D Model (.glb/.gltf) Loader for Crease 24
// Drop real rigged Mixamo / Blender / CC0 human models into ./assets/models/
//   ./assets/models/batter.glb
//   ./assets/models/bowler.glb
//   ./assets/models/stadium.glb
// Or load a local .glb file straight from Settings -> "Load Real .GLB Model"!

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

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
  if (size.y > 0.01) {
    const s = targetHeight / size.y;
    obj.scale.setScalar(s);
  }
  const box2 = new THREE.Box3().setFromObject(obj);
  obj.position.y -= box2.min.y;
}

function attachGltfToRig(rig, gltf, targetHeight = 1.82) {
  const model = gltf.scene;
  model.traverse((n) => {
    if (n.isMesh) {
      n.castShadow = true;
      n.receiveShadow = true;
    }
  });
  fitToHeight(model, targetHeight);

  // Hide procedural body while keeping root transform & shadow blob
  rig.body.visible = false;
  if (rig.realModel) rig.root.remove(rig.realModel);
  rig.realModel = model;
  rig.root.add(model);

  if (gltf.animations && gltf.animations.length) {
    rig.mixer = new THREE.AnimationMixer(model);
    rig.clips = gltf.animations;
    const idleClip =
      gltf.animations.find((c) => /idle|stance|breath/i.test(c.name)) ||
      gltf.animations[0];
    rig.mixer.clipAction(idleClip).play();
  }
}

export async function tryLoadBundledRealModels(scene3d) {
  const loaded = [];
  if (await exists('./assets/models/batter.glb')) {
    try {
      const gltf = await loader.loadAsync('./assets/models/batter.glb');
      attachGltfToRig(scene3d.striker, gltf, 1.82);
      loaded.push('batter.glb');
    } catch {}
  }
  if (await exists('./assets/models/bowler.glb')) {
    try {
      const gltf = await loader.loadAsync('./assets/models/bowler.glb');
      attachGltfToRig(scene3d.bowler, gltf, 1.86);
      loaded.push('bowler.glb');
    } catch {}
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

// Instant preview: load a .glb straight from user's laptop/phone file picker!
export function loadLocalGlbFile(file, slot, scene3d) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    loader.load(
      url,
      (gltf) => {
        if (slot === 'batter') attachGltfToRig(scene3d.striker, gltf, 1.82);
        else if (slot === 'bowler') attachGltfToRig(scene3d.bowler, gltf, 1.86);
        else if (slot === 'stadium') {
          if (scene3d.realStadium) scene3d.scene.remove(scene3d.realStadium);
          scene3d.realStadium = gltf.scene;
          scene3d.scene.add(gltf.scene);
        }
        URL.revokeObjectURL(url);
        resolve(gltf.animations?.length || 0);
      },
      undefined,
      (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      }
    );
  });
}
