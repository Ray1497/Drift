// js/tracks.js — 賽道幾何生成、天氣切換與貼圖
import { TRACK_WIDTH, SAMPLES, TRACK_DEFS } from './config.js';

function createAsphaltTexture(isDay) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = isDay ? '#3d4450' : '#1b2230';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512, y = Math.random() * 512, v = Math.random() * 35;
    ctx.fillStyle = `rgba(${180 + v}, ${180 + v}, ${190 + v}, ${Math.random() * 0.12})`;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(110, 0, 58, 512); ctx.fillRect(344, 0, 58, 512);
  ctx.fillStyle = isDay ? 'rgba(255,255,255,0.75)' : 'rgba(0,255,255,0.65)';
  ctx.fillRect(18, 0, 8, 512); ctx.fillRect(486, 0, 8, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4;
  return tex;
}

function createCheckerTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const ctx = c.getContext('2d');
  for (let y = 0; y < 64; y += 16)
    for (let x = 0; x < 256; x += 16) {
      ctx.fillStyle = ((x / 16 + y / 16) % 2 === 0) ? '#ffffff' : '#111111';
      ctx.fillRect(x, y, 16, 16);
    }
  return new THREE.CanvasTexture(c);
}

export function applyWeatherToScene(scene, dirLight, rainPoints, currentRoadMat, trackId, weather) {
  const def = TRACK_DEFS[trackId] || TRACK_DEFS.neon;
  rainPoints.visible = (weather === 'rain');
  if (weather === 'sunset') {
    scene.background = new THREE.Color(0xd97746); scene.fog = new THREE.Fog(0xd97746, 75, 250);
    dirLight.color.setHex(0xffb703); dirLight.intensity = 1.35;
  } else if (weather === 'rain') {
    scene.background = new THREE.Color(def.day ? 0x475569 : 0x060911); scene.fog = new THREE.Fog(def.day ? 0x475569 : 0x060911, 48, 190);
    dirLight.color.setHex(0x94a3b8); dirLight.intensity = 0.85;
  } else if (weather === 'fog') {
    scene.background = new THREE.Color(0x94a3b8); scene.fog = new THREE.Fog(0x94a3b8, 28, 115);
    dirLight.color.setHex(0xe2e8f0); dirLight.intensity = 0.9;
  } else {
    if (def.theme === 'coast') {
      scene.background = new THREE.Color(0x7cc8f8); scene.fog = new THREE.Fog(0x7cc8f8, 100, 320);
      dirLight.color.setHex(0xfff5e0); dirLight.intensity = 1.3;
    } else if (def.theme === 'desert') {
      scene.background = new THREE.Color(0xefb97e); scene.fog = new THREE.Fog(0xefb97e, 95, 290);
      dirLight.color.setHex(0xfff1d6); dirLight.intensity = 1.35;
    } else {
      scene.background = new THREE.Color(0x070a14); scene.fog = new THREE.Fog(0x070a14, 75, 260);
      dirLight.color.setHex(0x88f0ff); dirLight.intensity = 0.95;
    }
  }
  if (currentRoadMat) {
    currentRoadMat.roughness = (weather === 'rain') ? 0.25 : 0.82;
    currentRoadMat.metalness = (weather === 'rain') ? 0.45 : 0.08;
  }
}

export function buildTrackGeometry(trackGroup, trackId) {
  while (trackGroup.children.length > 0) trackGroup.remove(trackGroup.children[0]);
  const boostPads = [];
  const def = TRACK_DEFS[trackId] || TRACK_DEFS.neon;

  const groundColor = def.theme === 'coast' ? 0x62b352 : (def.theme === 'desert' ? 0xd99b52 : 0x0d121d);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshStandardMaterial({ color: groundColor, roughness: 0.96 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.06; trackGroup.add(ground);

  if (def.theme === 'coast') {
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(650, 260), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.25 }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.03, -210); trackGroup.add(sea);
  } else if (def.theme === 'desert') {
    const rockMat = new THREE.MeshStandardMaterial({ color: 0xa65e32, roughness: 0.95 });
    for (let m = 0; m < 14; m++) {
      const h = 18 + (m % 4) * 14, r = 16 + (m % 3) * 12;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), rockMat);
      const ang = (m / 14) * Math.PI * 2;
      rock.position.set(Math.cos(ang) * 185, h * 0.4, Math.sin(ang) * 185);
      rock.scale.set(1.2, h / r, 1.0); trackGroup.add(rock);
    }
  }

  const vecs = def.pts.map(([x, z]) => new THREE.Vector3(x, 0, z));
  const trackCurve = new THREE.CatmullRomCurve3(vecs, true, 'catmullrom', 0.5);
  const trackPoints = trackCurve.getSpacedPoints(SAMPLES);

  const currentRoadMat = new THREE.MeshStandardMaterial({ map: createAsphaltTexture(def.day), roughness: 0.82, metalness: 0.08 });
  const curbMat1 = new THREE.MeshStandardMaterial({ color: def.day ? 0xff3f34 : 0x00ffff, emissive: def.day ? 0x220000 : 0x006677 });
  const curbMat2 = new THREE.MeshStandardMaterial({ color: def.day ? 0xffffff : 0xff2e63, emissive: def.day ? 0x000000 : 0x660028 });
  const railMat = new THREE.MeshStandardMaterial({ color: def.day ? 0xcbd5e1 : 0x334155, metalness: 0.7, roughness: 0.35 });
  const arrowMat = new THREE.MeshBasicMaterial({ color: 0xffeb3b });

  for (let i = 0; i < SAMPLES; i++) {
    const p0 = trackPoints[(i - 2 + SAMPLES) % SAMPLES];
    const p1 = trackPoints[i];
    const p2 = trackPoints[(i + 1) % SAMPLES];
    const p3 = trackPoints[(i + 4) % SAMPLES];
    const segLen = p1.distanceTo(p2) + 1.8;
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    const angle = Math.atan2(p2.x - p1.x, p2.z - p1.z);
    const right = new THREE.Vector3(Math.cos(angle), 0, -Math.sin(angle));

    const seg = new THREE.Mesh(new THREE.BoxGeometry(TRACK_WIDTH, 0.12, segLen), currentRoadMat);
    seg.position.set(mid.x, 0, mid.z); seg.rotation.y = angle; trackGroup.add(seg);

    const curbMat = (i % 4 < 2) ? curbMat1 : curbMat2;
    for (const side of [-1, 1]) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.22, segLen), curbMat);
      c.position.set(mid.x + right.x * side * (TRACK_WIDTH / 2 + 0.4), 0.11, mid.z + right.z * side * (TRACK_WIDTH / 2 + 0.4));
      c.rotation.y = angle; trackGroup.add(c);

      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.75, segLen), railMat);
      rail.position.set(mid.x + right.x * side * (TRACK_WIDTH / 2 + 1.0), 0.42, mid.z + right.z * side * (TRACK_WIDTH / 2 + 1.0));
      rail.rotation.y = angle; trackGroup.add(rail);
    }

    if (i % 8 === 0) {
      const a1 = Math.atan2(p1.x - p0.x, p1.z - p0.z);
      const a2 = Math.atan2(p3.x - p2.x, p3.z - p2.z);
      let turn = a2 - a1;
      while (turn > Math.PI) turn -= Math.PI * 2; while (turn < -Math.PI) turn += Math.PI * 2;
      if (Math.abs(turn) > 0.2) {
        const outSide = turn > 0 ? -1 : 1;
        const sign = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.16), arrowMat);
        sign.position.set(mid.x + right.x * outSide * (TRACK_WIDTH / 2 + 1.6), 1.35, mid.z + right.z * outSide * (TRACK_WIDTH / 2 + 1.6));
        sign.rotation.y = angle + Math.PI / 2; trackGroup.add(sign);
      }
    }

    if (i % 3 === 0) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, p1.distanceTo(p2) * 0.8), new THREE.MeshBasicMaterial({ color: def.day ? 0xffffff : 0x00ffff }));
      dash.position.set(mid.x, 0.015, mid.z); dash.rotation.y = angle; trackGroup.add(dash);
    }

    if (i > 16 && i % 64 === 0) {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.16, 4.5), new THREE.MeshBasicMaterial({ color: 0x00ffaa }));
      pad.position.set(mid.x, 0.02, mid.z); pad.rotation.y = angle; trackGroup.add(pad);
      boostPads.push({ pos: mid.clone(), angle });
    }

    if (i % 12 === 0) {
      const side = (i % 24 === 0) ? 1 : -1;
      const ox = mid.x + right.x * side * (TRACK_WIDTH / 2 + 13 + (i % 7) * 2.5);
      const oz = mid.z + right.z * side * (TRACK_WIDTH / 2 + 13 + (i % 7) * 2.5);
      if (def.theme === 'coast') {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, 6.5, 7), new THREE.MeshStandardMaterial({ color: 0x8d6e63 }));
        trunk.position.set(ox, 3.25, oz); trackGroup.add(trunk);
        const leafMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.8 });
        for (let l = 0; l < 5; l++) {
          const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.16, 3.6), leafMat);
          leaf.position.set(ox, 6.5, oz); leaf.rotation.y = (l / 5) * Math.PI * 2; leaf.rotation.x = 0.28; trackGroup.add(leaf);
        }
      } else if (def.theme === 'desert') {
        const cactus = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 4.6, 8), new THREE.MeshStandardMaterial({ color: 0x386641 }));
        cactus.position.set(ox, 2.3, oz); trackGroup.add(cactus);
      } else {
        const bW = 7 + (i % 4) * 2.5, bD = 7 + (i % 3) * 2.5, bH = 18 + (i % 5) * 9;
        const neonColor = (i % 2 === 0) ? 0x00ffff : (i % 3 === 0 ? 0xff2e63 : 0xa55eea);
        const bldg = new THREE.Mesh(new THREE.BoxGeometry(bW, bH, bD), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, metalness: 0.45 }));
        bldg.position.set(ox, bH / 2, oz); bldg.rotation.y = angle; trackGroup.add(bldg);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(bW + 0.3, 0.65, bD + 0.3), new THREE.MeshBasicMaterial({ color: neonColor }));
        cap.position.set(ox, bH + 0.1, oz); cap.rotation.y = angle; trackGroup.add(cap);
      }
    }
  }

  const sp0 = trackPoints[0], sp1 = trackPoints[1];
  const startAngle = Math.atan2(sp1.x - sp0.x, sp1.z - sp0.z);
  const startRight = new THREE.Vector3(Math.cos(startAngle), 0, -Math.sin(startAngle));
  const line = new THREE.Mesh(new THREE.BoxGeometry(TRACK_WIDTH, 0.15, 2.6), new THREE.MeshBasicMaterial({ map: createCheckerTexture() }));
  line.position.set(sp0.x, 0.02, sp0.z); line.rotation.y = startAngle; trackGroup.add(line);

  const arch = new THREE.Mesh(new THREE.BoxGeometry(TRACK_WIDTH + 3.2, 1.4, 1.4), new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x00ffff, emissiveIntensity: 0.35 }));
  arch.position.set(sp0.x, 6.8, sp0.z); arch.rotation.y = startAngle; trackGroup.add(arch);

  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.9, 7.2, 1.1), railMat);
    leg.position.set(sp0.x + startRight.x * s * (TRACK_WIDTH / 2 + 1.2), 3.6, sp0.z + startRight.z * s * (TRACK_WIDTH / 2 + 1.2));
    leg.rotation.y = startAngle; trackGroup.add(leg);
  }

  return { trackPoints, trackCurve, boostPads, currentRoadMat };
}