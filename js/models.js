// js/models.js — Three.js 3D 跑車建模（程序化高質感跑車）
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

/**
 * 建立一台 3D 賽車群組
 * 回傳 { group, wheels, frontWheelPivots, brakeLights, flames, chassis }
 */
export function createCarModel(preset) {
  const group = new THREE.Group();

  // 材質
  const bodyMat = new THREE.MeshStandardMaterial({
    color: preset.bodyColor ?? 0x00d2ff,
    metalness: 0.72,
    roughness: 0.22
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    metalness: 0.3,
    roughness: 0.75
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.9,
    roughness: 0.08,
    transparent: true,
    opacity: 0.86
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: preset.accentColor ?? 0xff2e63,
    emissive: preset.accentColor ?? 0xff2e63,
    emissiveIntensity: 0.35,
    metalness: 0.6,
    roughness: 0.25
  });

  // 車身主體（可隨甩尾產生側傾 Body Roll）
  const chassis = new THREE.Group();
  group.add(chassis);

  // 1. 下層寬體底盤
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.52, 4.4), bodyMat);
  lowerBody.position.set(0, 0.52, 0);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  chassis.add(lowerBody);

  // 2. 前後寬體翼子板與側裙線條
  const skirtL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 3.6), accentMat);
  skirtL.position.set(-1.06, 0.34, 0);
  const skirtR = skirtL.clone();
  skirtR.position.x = 1.06;
  chassis.add(skirtL, skirtR);

  // 3. 流線車頭斜坡
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.26, 1.6), bodyMat);
  hood.position.set(0, 0.82, -1.25);
  hood.rotation.x = 0.14;
  hood.castShadow = true;
  chassis.add(hood);

  // 4. 座艙與擋風玻璃
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.56, 2.0), glassMat);
  cabin.position.set(0, 1.02, 0.12);
  cabin.castShadow = true;
  chassis.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.1, 1.45), bodyMat);
  roof.position.set(0, 1.32, 0.18);
  chassis.add(roof);

  // 5. 立體尾翼（依車輛設定調整高度）
  const spH = preset.spoilerHeight ?? 0.45;
  const wingStandL = new THREE.Mesh(new THREE.BoxGeometry(0.1, spH, 0.22), darkMat);
  wingStandL.position.set(-0.72, 0.78 + spH / 2, 1.88);
  const wingStandR = wingStandL.clone();
  wingStandR.position.x = 0.72;
  const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 0.46), accentMat);
  wingBlade.position.set(0, 0.78 + spH, 1.92);
  wingBlade.rotation.x = 0.12;
  wingBlade.castShadow = true;
  chassis.add(wingStandL, wingStandR, wingBlade);

  // 6. 發光頭燈（車頭 -Z 方向）
  const headLightMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  const headL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.08), headLightMat);
  headL.position.set(-0.68, 0.62, -2.21);
  const headR = headL.clone();
  headR.position.x = 0.68;
  chassis.add(headL, headR);

  // 7. 動態煞車尾燈（車尾 +Z 方向）
  const brakeLightMat = new THREE.MeshBasicMaterial({ color: 0xff1744 });
  const brakeBar = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.12, 0.08), brakeLightMat);
  brakeBar.position.set(0, 0.66, 2.21);
  chassis.add(brakeBar);

  // 8. 雙排氣管 + 氮氣火焰（預設隱藏，噴氮氣時顯示）
  const exhaustGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.22, 12);
  exhaustGeo.rotateX(Math.PI / 2);
  const exL = new THREE.Mesh(exhaustGeo, darkMat);
  exL.position.set(-0.56, 0.34, 2.24);
  const exR = exL.clone();
  exR.position.x = 0.56;
  chassis.add(exL, exR);

  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x00ffff,
    transparent: true,
    opacity: 0.9
  });
  const flameGeo = new THREE.ConeGeometry(0.11, 0.95, 10);
  flameGeo.rotateX(Math.PI / 2);
  const flameL = new THREE.Mesh(flameGeo, flameMat);
  flameL.position.set(-0.56, 0.34, 2.75);
  flameL.visible = false;
  const flameR = flameL.clone();
  flameR.position.x = 0.56;
  flameR.visible = false;
  chassis.add(flameL, flameR);

  // 9. 四顆獨立輪胎（前輪包在 pivot 裡以便轉向）
  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.32, 18);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.34, 8);
  rimGeo.rotateZ(Math.PI / 2);
  const rimMat = new THREE.MeshStandardMaterial({
    color: preset.accentColor ?? 0x00ffff,
    metalness: 0.8,
    roughness: 0.2
  });

  const wheelPositions = [
    { x: -1.04, z: -1.32, front: true },
    { x: 1.04, z: -1.32, front: true },
    { x: -1.04, z: 1.32, front: false },
    { x: 1.04, z: 1.32, front: false }
  ];

  const wheels = [];
  const frontWheelPivots = [];
  for (const wp of wheelPositions) {
    const tire = new THREE.Mesh(wheelGeo, darkMat);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    tire.add(rim);
    tire.castShadow = true;

    if (wp.front) {
      const pivot = new THREE.Group();
      pivot.position.set(wp.x, 0.38, wp.z);
      pivot.add(tire);
      group.add(pivot);
      frontWheelPivots.push(pivot);
    } else {
      tire.position.set(wp.x, 0.38, wp.z);
      group.add(tire);
    }
    wheels.push(tire);
  }

  return {
    group,
    chassis,
    wheels,
    frontWheelPivots,
    brakeLights: brakeBar,
    flames: [flameL, flameR]
  };
}