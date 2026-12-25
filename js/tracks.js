// js/tracks.js — 效能優化版（共用材質 + 降面數高質感 + 視距霧氣最佳化）
import { TRACK_WIDTH, SAMPLES, TRACK_DEFS } from './config.js';

const texCache = new Map();

function createAsphaltTexture(isDay) {
  const key = isDay ? 'asphalt_day' : 'asphalt_night';
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = isDay ? '#383f4a' : '#181e2c';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 256, y = Math.random() * 256, v = Math.random() * 36;
    ctx.fillStyle = `rgba(${170 + v},${170 + v},${185 + v},${Math.random() * 0.14})`;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(50, 0, 32, 256);
  ctx.fillRect(174, 0, 32, 256);
  ctx.fillStyle = isDay ? 'rgba(255,255,255,0.85)' : 'rgba(0,255,255,0.78)';
  ctx.fillRect(8, 0, 5, 256);
  ctx.fillRect(243, 0, 5, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  texCache.set(key, tex);
  return tex;
}

function createWindowTexture(accentHex) {
  const key = `win_${accentHex}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = 64; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#090e1a';
  ctx.fillRect(0, 0, 64, 128);
  const col = '#' + accentHex.toString(16).padStart(6, '0');
  for (let y = 6; y < 122; y += 10) {
    for (let x = 6; x < 58; x += 12) {
      if (Math.random() > 0.38) {
        ctx.fillStyle = Math.random() > 0.78 ? col : 'rgba(226,232,240,0.78)';
        ctx.fillRect(x, y, 7, 5);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  texCache.set(key, tex);
  return tex;
}

function createCheckerTexture() {
  if (texCache.has('checker')) return texCache.get('checker');
  const c = document.createElement('canvas');
  c.width = 128; c.height = 32;
  const ctx = c.getContext('2d');
  for (let y = 0; y < 32; y += 8)
    for (let x = 0; x < 128; x += 8) {
      ctx.fillStyle = ((x / 8 + y / 8) % 2 === 0) ? '#ffffff' : '#111111';
      ctx.fillRect(x, y, 8, 8);
    }
  const tex = new THREE.CanvasTexture(c);
  texCache.set('checker', tex);
  return tex;
}

export function applyWeatherToScene(scene, dirLight, rainPoints, currentRoadMat, trackId, weather) {
  const def = TRACK_DEFS[trackId] || TRACK_DEFS.neon;
  rainPoints.visible = (weather === 'rain');
  if (weather === 'sunset') {
    scene.background = new THREE.Color(0xd97746); scene.fog = new THREE.Fog(0xd97746, 68, 230);
    dirLight.color.setHex(0xffb703); dirLight.intensity = 1.35;
  } else if (weather === 'rain') {
    scene.background = new THREE.Color(def.day ? 0x475569 : 0x060911);
    scene.fog = new THREE.Fog(def.day ? 0x475569 : 0x060911, 42, 175);
    dirLight.color.setHex(0x94a3b8); dirLight.intensity = 0.85;
  } else if (weather === 'fog') {
    scene.background = new THREE.Color(0x94a3b8); scene.fog = new THREE.Fog(0x94a3b8, 24, 105);
    dirLight.color.setHex(0xe2e8f0); dirLight.intensity = 0.9;
  } else {
    if (def.theme === 'coast') {
      scene.background = new THREE.Color(0x7cc8f8); scene.fog = new THREE.Fog(0x7cc8f8, 90, 290);
      dirLight.color.setHex(0xfff5e0); dirLight.intensity = 1.3;
    } else if (def.theme === 'desert') {
      scene.background = new THREE.Color(0xefb97e); scene.fog = new THREE.Fog(0xefb97e, 85, 270);
      dirLight.color.setHex(0xfff1d6); dirLight.intensity = 1.35;
    } else {
      scene.background = new THREE.Color(0x060913); scene.fog = new THREE.Fog(0x060913, 68, 245);
      dirLight.color.setHex(0x88f0ff); dirLight.intensity = 0.95;
    }
  }
  if (currentRoadMat) {
    currentRoadMat.roughness = (weather === 'rain') ? 0.24 : 0.82;
    currentRoadMat.metalness = (weather === 'rain') ? 0.48 : 0.08;
  }
}

export function buildTrackGeometry(trackGroup, trackId) {
  while (trackGroup.children.length > 0) trackGroup.remove(trackGroup.children[0]);
  const boostPads = [];
  const def = TRACK_DEFS[trackId] || TRACK_DEFS.neon;

  const groundColor = def.theme === 'coast' ? 0x52a84b : (def.theme === 'desert' ? 0xd99b52 : 0x0b101b);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(760, 760),
    new THREE.MeshStandardMaterial({ color: groundColor, roughness: 0.96 })
  );
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.06;
  trackGroup.add(ground);

  if (def.theme === 'coast') {
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(720, 90), new THREE.MeshStandardMaterial({ color: 0xf4d599, roughness: 0.92 }));
    sand.rotation.x = -Math.PI / 2; sand.position.set(0, -0.04, -125);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(760, 300), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.2, metalness: 0.35 }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.03, -280);
    trackGroup.add(sand, sea);
  } else if (def.theme === 'desert') {
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x9c5328, roughness: 0.95 });
    const topMat = new THREE.MeshStandardMaterial({ color: 0xc2713a, roughness: 0.92 });
    for (let m = 0; m < 14; m++) {
      const h = 22 + (m % 4) * 16, r = 18 + (m % 3) * 14;
      const ang = (m / 14) * Math.PI * 2;
      const mx = Math.cos(ang) * (185 + (m % 2) * 30), mz = Math.sin(ang) * (185 + (m % 2) * 30);
      const mesa = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.72, r, h, 7), rockMat);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.74, r * 0.72, 2.5, 7), topMat);
      mesa.position.set(mx, h / 2 - 0.5, mz);
      cap.position.set(mx, h - 0.5, mz);
      trackGroup.add(mesa, cap);
    }
  }

  const vecs = def.pts.map(([x, z]) => new THREE.Vector3(x, 0, z));
  const trackCurve = new THREE.CatmullRomCurve3(vecs, true, 'catmullrom', 0.5);
  const trackPoints = trackCurve.getSpacedPoints(SAMPLES);

  // 共用材質（大幅降低著色器切換開銷）
  const currentRoadMat = new THREE.MeshStandardMaterial({ map: createAsphaltTexture(def.day), roughness: 0.82, metalness: 0.08 });
  const curbMat1 = new THREE.MeshStandardMaterial({ color: def.day ? 0xff3f34 : 0x00ffff, emissive: def.day ? 0x220000 : 0x006677 });
  const curbMat2 = new THREE.MeshStandardMaterial({ color: def.day ? 0xffffff : 0xff2e63, emissive: def.day ? 0x000000 : 0x660028 });
  const railMat = new THREE.MeshStandardMaterial({ color: def.day ? 0xcbd5e1 : 0x334155, metalness: 0.72, roughness: 0.32 });
  const dashMat = new THREE.MeshBasicMaterial({ color: def.day ? 0xffffff : 0x00ffff });
  const padMat = new THREE.MeshBasicMaterial({ color: 0x00ffaa });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.4 });
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: def.theme === 'neon' ? 0x00ffff : 0xfff3c4 });
  const arrowMat = new THREE.MeshBasicMaterial({ color: 0xffeb3b });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff1744 });
  const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x8d6e63 });
  const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.78 });
  const cactusMat = new THREE.MeshStandardMaterial({ color: 0x386641, roughness: 0.9 });

  const neonColors = [0x00ffff, 0xff2e63, 0xa55eea];
  const bldgMats = neonColors.map(c => new THREE.MeshStandardMaterial({ map: createWindowTexture(c), roughness: 0.45, metalness: 0.5 }));
  const capMats = neonColors.map(c => new THREE.MeshBasicMaterial({ color: c }));

  // 共用幾何體（減少記憶體分配）
  const poleGeo = new THREE.CylinderGeometry(0.1, 0.14, 7.2, 6);
  const armGeo = new THREE.BoxGeometry(2.2, 0.12, 0.14);
  const lampGeo = new THREE.BoxGeometry(0.9, 0.14, 0.36);
  const signGeo = new THREE.BoxGeometry(1.15, 0.95, 0.16);
  const padGeo = new THREE.BoxGeometry(5.2, 0.16, 4.6);
  const beaconGeo = new THREE.SphereGeometry(0.32, 6, 6);
  const spireGeo = new THREE.CylinderGeometry(0.08, 0.18, 6, 5);

  for (let i = 0; i < SAMPLES; i += 2) {
    const p0 = trackPoints[(i - 2 + SAMPLES) % SAMPLES];
    const p1 = trackPoints[i];
    const p2 = trackPoints[(i + 2) % SAMPLES];
    const p3 = trackPoints[(i + 6) % SAMPLES];
    const segLen = p1.distanceTo(p2) + 1.4;
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    const angle = Math.atan2(p2.x - p1.x, p2.z - p1.z);
    const right = new THREE.Vector3(Math.cos(angle), 0, -Math.sin(angle));

    const seg = new THREE.Mesh(new THREE.BoxGeometry(TRACK_WIDTH, 0.12, segLen), currentRoadMat);
    seg.position.set(mid.x, 0, mid.z); seg.rotation.y = angle; trackGroup.add(seg);

    const curbMat = (i % 4 < 2) ? curbMat1 : curbMat2;
    for (const side of [-1, 1]) {
      const cx = mid.x + right.x * side * (TRACK_WIDTH / 2 + 0.42);
      const cz = mid.z + right.z * side * (TRACK_WIDTH / 2 + 0.42);
      const c = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.22, segLen), curbMat);
      c.position.set(cx, 0.11, cz); c.rotation.y = angle; trackGroup.add(c);

      const rx = mid.x + right.x * side * (TRACK_WIDTH / 2 + 1.02);
      const rz = mid.z + right.z * side * (TRACK_WIDTH / 2 + 1.02);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.72, segLen), railMat);
      rail.position.set(rx, 0.44, rz); rail.rotation.y = angle; trackGroup.add(rail);

      if (i % 20 === 0) {
        const lx = mid.x + right.x * side * (TRACK_WIDTH / 2 + 2.4);
        const lz = mid.z + right.z * side * (TRACK_WIDTH / 2 + 2.4);
        const pole = new THREE.Mesh(poleGeo, poleMat); pole.position.set(lx, 3.6, lz);
        const arm = new THREE.Mesh(armGeo, poleMat); arm.position.set(lx - right.x * side * 0.9, 7.1, lz - right.z * side * 0.9); arm.rotation.y = angle;
        const lamp = new THREE.Mesh(lampGeo, lampGlowMat); lamp.position.set(lx - right.x * side * 1.6, 7.0, lz - right.z * side * 1.6); lamp.rotation.y = angle;
        trackGroup.add(pole, arm, lamp);
      }
    }

    if (i % 8 === 0) {
      const a1 = Math.atan2(p1.x - p0.x, p1.z - p0.z);
      const a2 = Math.atan2(p3.x - p2.x, p3.z - p2.z);
      let turn = a2 - a1;
      while (turn > Math.PI) turn -= Math.PI * 2;
      while (turn < -Math.PI) turn += Math.PI * 2;
      if (Math.abs(turn) > 0.22) {
        const outSide = turn > 0 ? -1 : 1;
        const sign = new THREE.Mesh(signGeo, arrowMat);
        sign.position.set(mid.x + right.x * outSide * (TRACK_WIDTH / 2 + 1.65), 1.4, mid.z + right.z * outSide * (TRACK_WIDTH / 2 + 1.65));
        sign.rotation.y = angle + Math.PI / 2; trackGroup.add(sign);
      }
    }

    if (i % 6 === 0) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, segLen * 0.55), dashMat);
      dash.position.set(mid.x, 0.015, mid.z); dash.rotation.y = angle; trackGroup.add(dash);
    }

    if (i > 16 && i % 64 === 0) {
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.set(mid.x, 0.02, mid.z); pad.rotation.y = angle; trackGroup.add(pad);
      boostPads.push({ pos: mid.clone(), angle, cooldown: 0 });
    }

    if (i % 12 === 0) {
      const side = (i % 24 === 0) ? 1 : -1;
      const distOut = TRACK_WIDTH / 2 + 14 + (i % 5) * 3.5;
      const ox = mid.x + right.x * side * distOut;
      const oz = mid.z + right.z * side * distOut;

      if (def.theme === 'coast') {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.48, 7.2, 6), palmTrunkMat);
        trunk.position.set(ox, 3.6, oz); trackGroup.add(trunk);
        for (let l = 0; l < 5; l++) {
          const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 4.0), palmLeafMat);
          leaf.position.set(ox, 7.1, oz); leaf.rotation.y = (l / 5) * Math.PI * 2; leaf.rotation.x = 0.30;
          trackGroup.add(leaf);
        }
      } else if (def.theme === 'desert') {
        const mainC = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 5.2, 6), cactusMat);
        mainC.position.set(ox, 2.6, oz);
        const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 2.1, 6), cactusMat);
        armL.position.set(ox - 0.85, 3.2, oz); armL.rotation.z = 0.45;
        trackGroup.add(mainC, armL);
      } else {
        const bW = 8 + (i % 4) * 2.8, bD = 8 + (i % 3) * 2.8, bH = 22 + (i % 5) * 11;
        const ci = (i / 12) % 3 | 0;
        const bldg = new THREE.Mesh(new THREE.BoxGeometry(bW, bH, bD), bldgMats[ci]);
        bldg.position.set(ox, bH / 2, oz); bldg.rotation.y = angle;
        const cap = new THREE.Mesh(new THREE.BoxGeometry(bW + 0.35, 0.72, bD + 0.35), capMats[ci]);
        cap.position.set(ox, bH + 0.1, oz); cap.rotation.y = angle;
        const spire = new THREE.Mesh(spireGeo, poleMat); spire.position.set(ox, bH + 3.2, oz);
        const beacon = new THREE.Mesh(beaconGeo, beaconMat); beacon.position.set(ox, bH + 6.3, oz);
        trackGroup.add(bldg, cap, spire, beacon);
      }
    }
  }

  // 起終點線、龍門架與觀眾看台
  const sp0 = trackPoints[0], sp1 = trackPoints[1];
  const startAngle = Math.atan2(sp1.x - sp0.x, sp1.z - sp0.z);
  const startRight = new THREE.Vector3(Math.cos(startAngle), 0, -Math.sin(startAngle));
  const line = new THREE.Mesh(new THREE.BoxGeometry(TRACK_WIDTH, 0.15, 2.8), new THREE.MeshBasicMaterial({ map: createCheckerTexture() }));
  line.position.set(sp0.x, 0.02, sp0.z); line.rotation.y = startAngle; trackGroup.add(line);

  const arch = new THREE.Mesh(
    new THREE.BoxGeometry(TRACK_WIDTH + 3.6, 1.5, 1.6),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x00ffff, emissiveIntensity: 0.42 })
  );
  arch.position.set(sp0.x, 7.2, sp0.z); arch.rotation.y = startAngle; trackGroup.add(arch);

  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(1.0, 7.6, 1.2), railMat);
    leg.position.set(sp0.x + startRight.x * s * (TRACK_WIDTH / 2 + 1.3), 3.8, sp0.z + startRight.z * s * (TRACK_WIDTH / 2 + 1.3));
    leg.rotation.y = startAngle; trackGroup.add(leg);

    const stand = new THREE.Mesh(new THREE.BoxGeometry(6.5, 4.8, 22), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.35 }));
    stand.position.set(sp0.x + startRight.x * s * (TRACK_WIDTH / 2 + 8.5), 2.4, sp0.z + startRight.z * s * (TRACK_WIDTH / 2 + 8.5));
    stand.rotation.y = startAngle;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.4, 23), new THREE.MeshBasicMaterial({ color: def.theme === 'neon' ? 0x00ffff : 0xffffff }));
    roof.position.set(stand.position.x, 5.1, stand.position.z); roof.rotation.y = startAngle;
    trackGroup.add(stand, roof);
  }

  return { trackPoints, trackCurve, boostPads, currentRoadMat };
}