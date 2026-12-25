// js/tracks.js — 精緻化賽道（高解析貼圖、路燈、建築發光窗戶、觀眾看台、海岸沙灘、沙漠岩山）
import { TRACK_WIDTH, SAMPLES, TRACK_DEFS } from './config.js';

function createAsphaltTexture(isDay) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = isDay ? '#383f4a' : '#181e2c';
  ctx.fillRect(0, 0, 512, 512);
  // 細膩瀝青顆粒
  for (let i = 0; i < 8500; i++) {
    const x = Math.random() * 512, y = Math.random() * 512, v = Math.random() * 40;
    ctx.fillStyle = `rgba(${170 + v}, ${170 + v}, ${185 + v}, ${Math.random() * 0.13})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // 雙輪胎行駛壓痕
  ctx.fillStyle = 'rgba(0,0,0,0.19)';
  ctx.fillRect(102, 0, 62, 512);
  ctx.fillRect(348, 0, 62, 512);
  // 兩側實線標線
  ctx.fillStyle = isDay ? 'rgba(255,255,255,0.82)' : 'rgba(0,255,255,0.72)';
  ctx.fillRect(16, 0, 10, 512);
  ctx.fillRect(486, 0, 10, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 8;
  return tex;
}

function createWindowTexture(accentHex) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#090e1a';
  ctx.fillRect(0, 0, 128, 256);
  const col = '#' + accentHex.toString(16).padStart(6, '0');
  for (let y = 10; y < 246; y += 16) {
    for (let x = 10; x < 118; x += 18) {
      const lit = Math.random() > 0.35;
      if (lit) {
        ctx.fillStyle = Math.random() > 0.78 ? col : 'rgba(226, 232, 240, 0.75)';
        ctx.fillRect(x, y, 10, 8);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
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
      scene.background = new THREE.Color(0x060913); scene.fog = new THREE.Fog(0x060913, 75, 270);
      dirLight.color.setHex(0x88f0ff); dirLight.intensity = 0.95;
    }
  }
  if (currentRoadMat) {
    currentRoadMat.roughness = (weather === 'rain') ? 0.22 : 0.80;
    currentRoadMat.metalness = (weather === 'rain') ? 0.50 : 0.10;
  }
}

export function buildTrackGeometry(trackGroup, trackId) {
  while (trackGroup.children.length > 0) trackGroup.remove(trackGroup.children[0]);
  const boostPads = [];
  const def = TRACK_DEFS[trackId] || TRACK_DEFS.neon;

  // 地形底盤
  const groundColor = def.theme === 'coast' ? 0x52a84b : (def.theme === 'desert' ? 0xd99b52 : 0x0b101b);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshStandardMaterial({ color: groundColor, roughness: 0.96 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.06; trackGroup.add(ground);

  // 主題遠景
  if (def.theme === 'coast') {
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(720, 90), new THREE.MeshStandardMaterial({ color: 0xf4d599, roughness: 0.92 }));
    sand.rotation.x = -Math.PI / 2; sand.position.set(0, -0.04, -125); trackGroup.add(sand);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(800, 320), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.18, metalness: 0.35 }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.03, -290); trackGroup.add(sea);
  } else if (def.theme === 'desert') {
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x9c5328, roughness: 0.95 });
    const topMat = new THREE.MeshStandardMaterial({ color: 0xc2713a, roughness: 0.92 });
    for (let m = 0; m < 18; m++) {
      const h = 22 + (m % 4) * 16, r = 18 + (m % 3) * 14;
      const mesa = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.72, r, h, 8), rockMat);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.74, r * 0.72, 2.5, 8), topMat);
      const ang = (m / 18) * Math.PI * 2;
      const mx = Math.cos(ang) * (185 + (m % 2) * 35), mz = Math.sin(ang) * (185 + (m % 2) * 35);
      mesa.position.set(mx, h / 2 - 0.5, mz);
      cap.position.set(mx, h - 0.5, mz);
      trackGroup.add(mesa, cap);
    }
  }

  const vecs = def.pts.map(([x, z]) => new THREE.Vector3(x, 0, z));
  const trackCurve = new THREE.CatmullRomCurve3(vecs, true, 'catmullrom', 0.5);
  const trackPoints = trackCurve.getSpacedPoints(SAMPLES);

  const currentRoadMat = new THREE.MeshStandardMaterial({ map: createAsphaltTexture(def.day), roughness: 0.80, metalness: 0.10 });
  const curbMat1 = new THREE.MeshStandardMaterial({ color: def.day ? 0xff3f34 : 0x00ffff, emissive: def.day ? 0x220000 : 0x006677 });
  const curbMat2 = new THREE.MeshStandardMaterial({ color: def.day ? 0xffffff : 0xff2e63, emissive: def.day ? 0x000000 : 0x660028 });
  const railMat = new THREE.MeshStandardMaterial({ color: def.day ? 0xcbd5e1 : 0x334155, metalness: 0.75, roughness: 0.30 });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.4 });
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: def.theme === 'neon' ? 0x00ffff : 0xfff3c4 });
  const arrowMat = new THREE.MeshBasicMaterial({ color: 0xffeb3b });

  // 預建 3 種城市窗戶貼圖
  const bldgTexs = [createWindowTexture(0x00ffff), createWindowTexture(0xff2e63), createWindowTexture(0xa55eea)];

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

    // 雙層護欄與路肩
    const curbMat = (i % 4 < 2) ? curbMat1 : curbMat2;
    for (const side of [-1, 1]) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.22, segLen), curbMat);
      c.position.set(mid.x + right.x * side * (TRACK_WIDTH / 2 + 0.42), 0.11, mid.z + right.z * side * (TRACK_WIDTH / 2 + 0.42));
      c.rotation.y = angle; trackGroup.add(c);

      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.72, segLen), railMat);
      rail.position.set(mid.x + right.x * side * (TRACK_WIDTH / 2 + 1.02), 0.44, mid.z + right.z * side * (TRACK_WIDTH / 2 + 1.02));
      rail.rotation.y = angle; trackGroup.add(rail);

      // 夜間發光路燈柱（每 16 段一組）
      if (i % 16 === 0) {
        const lx = mid.x + right.x * side * (TRACK_WIDTH / 2 + 2.4);
        const lz = mid.z + right.z * side * (TRACK_WIDTH / 2 + 2.4);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 7.2, 8), poleMat);
        pole.position.set(lx, 3.6, lz);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.14), poleMat);
        arm.position.set(lx - right.x * side * 0.9, 7.1, lz - right.z * side * 0.9);
        arm.rotation.y = angle;
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.36), lampGlowMat);
        lamp.position.set(lx - right.x * side * 1.6, 7.0, lz - right.z * side * 1.6);
        lamp.rotation.y = angle;
        trackGroup.add(pole, arm, lamp);
      }
    }

    // 彎道箭頭指示牌
    if (i % 8 === 0) {
      const a1 = Math.atan2(p1.x - p0.x, p1.z - p0.z);
      const a2 = Math.atan2(p3.x - p2.x, p3.z - p2.z);
      let turn = a2 - a1;
      while (turn > Math.PI) turn -= Math.PI * 2; while (turn < -Math.PI) turn += Math.PI * 2;
      if (Math.abs(turn) > 0.2) {
        const outSide = turn > 0 ? -1 : 1;
        const sign = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.95, 0.16), arrowMat);
        sign.position.set(mid.x + right.x * outSide * (TRACK_WIDTH / 2 + 1.65), 1.4, mid.z + right.z * outSide * (TRACK_WIDTH / 2 + 1.65));
        sign.rotation.y = angle + Math.PI / 2; trackGroup.add(sign);
      }
    }

    // 中線虛線
    if (i % 3 === 0) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, p1.distanceTo(p2) * 0.8), new THREE.MeshBasicMaterial({ color: def.day ? 0xffffff : 0x00ffff }));
      dash.position.set(mid.x, 0.015, mid.z); dash.rotation.y = angle; trackGroup.add(dash);
    }

    // 加速帶
    if (i > 16 && i % 64 === 0) {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.16, 4.6), new THREE.MeshBasicMaterial({ color: 0x00ffaa }));
      pad.position.set(mid.x, 0.02, mid.z); pad.rotation.y = angle; trackGroup.add(pad);
      boostPads.push({ pos: mid.clone(), angle });
    }

    // 主題裝飾物（建築 / 棕櫚樹 / 仙人掌）
    if (i % 10 === 0) {
      const side = (i % 20 === 0) ? 1 : -1;
      const distOut = TRACK_WIDTH / 2 + 13 + (i % 7) * 3.0;
      const ox = mid.x + right.x * side * distOut;
      const oz = mid.z + right.z * side * distOut;

      if (def.theme === 'coast') {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.48, 7.2, 8), new THREE.MeshStandardMaterial({ color: 0x8d6e63 }));
        trunk.position.set(ox, 3.6, oz); trackGroup.add(trunk);
        const leafMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.78 });
        for (let l = 0; l < 6; l++) {
          const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 4.0), leafMat);
          leaf.position.set(ox, 7.1, oz);
          leaf.rotation.y = (l / 6) * Math.PI * 2;
          leaf.rotation.x = 0.30;
          trackGroup.add(leaf);
        }
      } else if (def.theme === 'desert') {
        const cMat = new THREE.MeshStandardMaterial({ color: 0x386641, roughness: 0.9 });
        const mainC = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 5.2, 8), cMat);
        mainC.position.set(ox, 2.6, oz);
        const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 2.1, 8), cMat);
        armL.position.set(ox - 0.85, 3.2, oz); armL.rotation.z = 0.45;
        const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.30, 1.8, 8), cMat);
        armR.position.set(ox + 0.8, 2.7, oz); armR.rotation.z = -0.5;
        trackGroup.add(mainC, armL, armR);
      } else {
        const bW = 8 + (i % 4) * 2.8, bD = 8 + (i % 3) * 2.8, bH = 22 + (i % 5) * 11;
        const neonColors = [0x00ffff, 0xff2e63, 0xa55eea];
        const ci = i % 3;
        const bldg = new THREE.Mesh(
          new THREE.BoxGeometry(bW, bH, bD),
          new THREE.MeshStandardMaterial({ map: bldgTexs[ci], roughness: 0.45, metalness: 0.55 })
        );
        bldg.position.set(ox, bH / 2, oz); bldg.rotation.y = angle;
        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(bW + 0.35, 0.72, bD + 0.35),
          new THREE.MeshBasicMaterial({ color: neonColors[ci] })
        );
        cap.position.set(ox, bH + 0.1, oz); cap.rotation.y = angle;
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.18, 6, 6), poleMat);
        spire.position.set(ox, bH + 3.2, oz);
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff1744 }));
        beacon.position.set(ox, bH + 6.3, oz);
        trackGroup.add(bldg, cap, spire, beacon);
      }
    }
  }

  // 起終點線、發光龍門架與觀眾看台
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
  }

  // 起跑線兩側觀眾看台
  for (const s of [-1, 1]) {
    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(6.5, 4.8, 22),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.35 })
    );
    stand.position.set(sp0.x + startRight.x * s * (TRACK_WIDTH / 2 + 8.5), 2.4, sp0.z + startRight.z * s * (TRACK_WIDTH / 2 + 8.5));
    stand.rotation.y = startAngle;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.4, 23), new THREE.MeshBasicMaterial({ color: def.theme === 'neon' ? 0x00ffff : 0xffffff }));
    roof.position.set(stand.position.x, 5.1, stand.position.z);
    roof.rotation.y = startAngle;
    trackGroup.add(stand, roof);
  }

  return { trackPoints, trackCurve, boostPads, currentRoadMat };
}