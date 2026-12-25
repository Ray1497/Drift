// js/cars.js — 精緻化 6 大車款 3D 建模（含寬體、擾流、擴散器、燈組、碟盤與內裝輪廓）
export function createCarMesh(colorHex, carType = 'gt3', isGhost = false) {
  const g = new THREE.Group();
  const bodyPivot = new THREE.Group();
  g.add(bodyPivot);

  // 材質定義
  const paintMat = isGhost
    ? new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.30 })
    : new THREE.MeshPhysicalMaterial({
        color: colorHex,
        metalness: carType === 'ev' ? 0.52 : 0.78,
        roughness: carType === 'muscle' ? 0.26 : 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04
      });
  const carbonMat = isGhost ? paintMat : new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.36, metalness: 0.65 });
  const darkTrimMat = isGhost ? paintMat : new THREE.MeshStandardMaterial({ color: 0x1a1d24, roughness: 0.7, metalness: 0.3 });
  const glassMat = isGhost ? paintMat : new THREE.MeshPhysicalMaterial({ color: 0x050d16, metalness: 0.15, roughness: 0.05, clearcoat: 1.0, opacity: 0.9, transparent: true });
  const tireMat = isGhost ? paintMat : new THREE.MeshStandardMaterial({ color: 0x0e0e10, roughness: 0.92, metalness: 0.05 });
  const rimMat = isGhost ? paintMat : new THREE.MeshStandardMaterial({ color: 0xaab4c2, roughness: 0.2, metalness: 0.95 });
  const discMat = isGhost ? paintMat : new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.85 });
  const caliperMat = isGhost ? paintMat : new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.25, metalness: 0.5 });
  const chromeMat = isGhost ? paintMat : new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.1, metalness: 0.98 });
  const headLightMat = new THREE.MeshBasicMaterial({ color: 0xf0f9ff });
  const drlMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
  const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xff1744 });
  const neonCyan = new THREE.MeshBasicMaterial({ color: 0x00ffff });
  const stripeMat = isGhost ? paintMat : new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.4 });

  // 精緻輪組（含碟盤、卡鉗、多幅輪圈、輪胎內外緣）
  function addWheels(positions, radius = 0.43, width = 0.36, camber = 0, rimAccent = false) {
    const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 28);
    tireGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(radius * 0.69, radius * 0.69, width + 0.012, 24);
    rimGeo.rotateZ(Math.PI / 2);
    const discGeo = new THREE.CylinderGeometry(radius * 0.52, radius * 0.52, 0.06, 20);
    discGeo.rotateZ(Math.PI / 2);
    const spokeGeo = new THREE.BoxGeometry(width + 0.024, radius * 1.28, 0.04);
    const caliperGeo = new THREE.BoxGeometry(width * 0.52, radius * 0.44, 0.15);

    for (const [wx, wz] of positions) {
      const wGroup = new THREE.Group();
      wGroup.position.set(wx, radius, wz);
      wGroup.rotation.z = wx < 0 ? camber : -camber;
      wGroup.add(new THREE.Mesh(tireGeo, tireMat));

      if (!isGhost) {
        const disc = new THREE.Mesh(discGeo, discMat);
        disc.position.x = wx < 0 ? 0.04 : -0.04;
        wGroup.add(disc);

        const rim = new THREE.Mesh(rimGeo, rimMat);
        wGroup.add(rim);

        for (let i = 0; i < 5; i++) {
          const spoke = new THREE.Mesh(spokeGeo, i % 2 === 0 ? carbonMat : rimMat);
          spoke.rotation.x = (i * Math.PI) / 5;
          wGroup.add(spoke);
        }
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, width + 0.03, 12), chromeMat);
        hub.rotation.z = Math.PI / 2;
        wGroup.add(hub);

        if (rimAccent) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.66, 0.024, 8, 24), neonCyan);
          ring.rotation.y = Math.PI / 2;
          ring.position.x = wx < 0 ? -width / 2 : width / 2;
          wGroup.add(ring);
        }
        const cal = new THREE.Mesh(caliperGeo, caliperMat);
        cal.position.set(wx < 0 ? 0.06 : -0.06, 0.08, -radius * 0.34);
        wGroup.add(cal);
      }
      g.add(wGroup);
    }
  }

  // 共用細節：後視鏡、排氣管、擴散器
  function addMirrors(xOff = 0.88, yPos = 0.92, zPos = 0.55) {
    if (isGhost) return;
    for (const s of [-1, 1]) {
      const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.08), carbonMat);
      stalk.position.set(s * xOff, yPos - 0.04, zPos);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.14), paintMat);
      cap.position.set(s * (xOff + 0.12), yPos, zPos - 0.02);
      bodyPivot.add(stalk, cap);
    }
  }

  function addDiffuserAndExhaust(zRear = -2.22, dual = true) {
    if (isGhost) return;
    const diff = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.16, 0.34), carbonMat);
    diff.position.set(0, 0.22, zRear + 0.1);
    bodyPivot.add(diff);
    for (let i = -2; i <= 2; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.38), carbonMat);
      fin.position.set(i * 0.32, 0.21, zRear + 0.08);
      bodyPivot.add(fin);
    }
    const exGeo = new THREE.CylinderGeometry(0.085, 0.095, 0.28, 14);
    exGeo.rotateX(Math.PI / 2);
    if (dual) {
      for (const s of [-1, 1]) {
        const pipe = new THREE.Mesh(exGeo, chromeMat);
        pipe.position.set(s * 0.48, 0.30, zRear);
        bodyPivot.add(pipe);
      }
    } else {
      for (const ox of [-0.18, 0, 0.18]) {
        const pipe = new THREE.Mesh(exGeo, chromeMat);
        pipe.position.set(ox, 0.32, zRear);
        bodyPivot.add(pipe);
      }
    }
  }

  // 氮氣火焰
  const flameGeo = new THREE.ConeGeometry(0.21, 1.8, 12);
  flameGeo.rotateX(-Math.PI / 2);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.92 });
  const flameL = new THREE.Mesh(flameGeo, flameMat.clone());
  const flameR = new THREE.Mesh(flameGeo, flameMat.clone());
  flameL.position.set(-0.48, 0.30, -3.05);
  flameR.position.set(0.48, 0.30, -3.05);
  flameL.visible = false;
  flameR.visible = false;
  bodyPivot.add(flameL, flameR);

  // 底部陰影感底板
  if (!isGhost && carType !== 'f1') {
    const floorPan = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.08, 4.18), darkTrimMat);
    floorPan.position.set(0, 0.18, 0);
    bodyPivot.add(floorPan);
  }

  if (carType === 'f1') {
    // 方程式 F1
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.30, 2.4), paintMat);
    nose.position.set(0, 0.35, 1.18); nose.rotation.x = 0.06;
    const monocoque = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.42, 2.25), paintMat);
    monocoque.position.set(0, 0.46, -0.55);
    const frontWingMain = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.06, 0.48), carbonMat);
    frontWingMain.position.set(0, 0.15, 2.28);
    const frontWingFlap = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.05, 0.24), paintMat);
    frontWingFlap.position.set(0, 0.22, 2.12); frontWingFlap.rotation.x = -0.22;
    const airbox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.50, 1.35), paintMat);
    airbox.position.set(0, 0.90, -0.95);
    const tCam = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.10), carbonMat);
    tCam.position.set(0, 1.24, -0.58);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 10, 20, Math.PI), carbonMat);
    halo.rotation.x = Math.PI / 2; halo.position.set(0, 0.78, 0.05);
    const haloPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.08), carbonMat);
    haloPillar.position.set(0, 0.66, 0.36); haloPillar.rotation.x = -0.35;
    const rearWing = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.10, 0.44), carbonMat);
    rearWing.position.set(0, 1.18, -2.02);
    const drsFlap = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.07, 0.22), paintMat);
    drsFlap.position.set(0, 1.30, -2.14); drsFlap.rotation.x = 0.25;
    const rearStrut = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.72, 0.24), carbonMat);
    rearStrut.position.set(0, 0.78, -1.92);
    const rainLed = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.08), tailLightMat);
    rainLed.position.set(0, 0.42, -2.26);
    bodyPivot.add(nose, monocoque, frontWingMain, frontWingFlap, airbox, tCam, halo, haloPillar, rearWing, drsFlap, rearStrut, rainLed);
    for (const s of [-1, 1]) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.36, 1.72), paintMat);
      sp.position.set(s * 0.64, 0.38, -0.58);
      const inlet = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.10), darkTrimMat);
      inlet.position.set(s * 0.64, 0.40, 0.29);
      const endF = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.30, 0.62), paintMat);
      endF.position.set(s * 1.22, 0.26, 2.22);
      const endR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.52), paintMat);
      endR.position.set(s * 0.76, 1.12, -2.06);
      bodyPivot.add(sp, inlet, endF, endR);
    }
    flameL.position.set(0, 0.38, -2.85);
    flameR.position.set(0, 0.38, -2.85);
    addWheels([[-1.10, 1.44], [1.10, 1.44]], 0.43, 0.38);
    addWheels([[-1.15, -1.42], [1.15, -1.42]], 0.49, 0.48);

  } else if (carType === 'hyper') {
    // 極速超跑 Hyper
    const core = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.38, 4.52), paintMat);
    core.position.set(0, 0.43, 0);
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.06, 0.55), carbonMat);
    splitter.position.set(0, 0.18, 2.15);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.22, 1.68), paintMat);
    hood.position.set(0, 0.54, 1.44); hood.rotation.x = 0.24;
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.88, 22, 14), glassMat);
    canopy.scale.set(0.96, 0.45, 1.50); canopy.position.set(0, 0.82, 0.04);
    const roofScoop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.85), carbonMat);
    roofScoop.position.set(0, 1.16, -0.35);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.07, 0.44), paintMat);
    wing.position.set(0, 1.16, -2.10);
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.08, 0.08), tailLightMat);
    tailBar.position.set(0, 0.62, -2.27);
    const underNeon = new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.03, 3.80), neonCyan);
    underNeon.position.set(0, 0.14, 0);
    bodyPivot.add(core, splitter, hood, canopy, roofScoop, wing, tailBar, underNeon);
    for (const s of [-1, 1]) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.22), carbonMat);
      st.position.set(s * 0.56, 0.90, -1.96);
      const sideSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 2.35), carbonMat);
      sideSkirt.position.set(s * 1.06, 0.22, 0);
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.18), headLightMat);
      hl.position.set(s * 0.68, 0.51, 2.16);
      const endPlate = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.48), carbonMat);
      endPlate.position.set(s * 1.09, 1.16, -2.10);
      bodyPivot.add(st, sideSkirt, hl, endPlate);
    }
    addMirrors(0.92, 0.86, 0.62);
    addDiffuserAndExhaust(-2.26, false);
    flameL.position.set(-0.14, 0.32, -3.05);
    flameR.position.set(0.14, 0.32, -3.05);
    addWheels([[-1.06, 1.38], [1.06, 1.38], [-1.10, -1.36], [1.10, -1.36]], 0.44, 0.39);

  } else if (carType === 'muscle') {
    // 美式肌肉車（含雙條白色賽車拉花與外露增壓器）
    const core = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.58, 4.58), paintMat);
    core.position.set(0, 0.56, 0);
    const longHood = new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.18, 1.98), paintMat);
    longHood.position.set(0, 0.86, 1.25);
    const blower = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.30, 0.72), chromeMat);
    blower.position.set(0, 1.06, 1.18);
    const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.14, 0.48), carbonMat);
    scoop.position.set(0, 1.24, 1.32);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.52, 1.56), glassMat);
    cabin.position.set(0, 1.08, -0.35);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.10, 1.30), paintMat);
    roof.position.set(0, 1.35, -0.35);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.28, 0.10), darkTrimMat);
    grille.position.set(0, 0.54, 2.28);
    const duckTail = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.16, 0.22), carbonMat);
    duckTail.position.set(0, 0.90, -2.22); duckTail.rotation.x = 0.35;
    bodyPivot.add(core, longHood, blower, scoop, cabin, roof, grille, duckTail);
    // 雙賽車條紋
    for (const s of [-0.22, 0.22]) {
      const stHood = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 2.02), stripeMat);
      stHood.position.set(s, 0.96, 1.24);
      const stRoof = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 1.32), stripeMat);
      stRoof.position.set(s, 1.41, -0.35);
      bodyPivot.add(stHood, stRoof);
    }
    for (const s of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.12), headLightMat);
      hl.position.set(s * 0.66, 0.64, 2.28);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.10), tailLightMat);
      tl.position.set(s * 0.62, 0.64, -2.28);
      bodyPivot.add(hl, tl);
    }
    addMirrors(0.92, 0.96, 0.45);
    addDiffuserAndExhaust(-2.29, true);
    addWheels([[-1.02, 1.36], [1.02, 1.36]], 0.44, 0.36);
    addWheels([[-1.06, -1.32], [1.06, -1.32]], 0.49, 0.45);

  } else if (carType === 'ev') {
    // 電動猛獸 EV-X
    const core = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.50, 4.42), paintMat);
    core.position.set(0, 0.50, 0);
    const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.94, 22, 14), glassMat);
    bubble.scale.set(0.96, 0.48, 1.58); bubble.position.set(0, 0.92, -0.05);
    const frontBar = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.09, 0.10), neonCyan);
    frontBar.position.set(0, 0.62, 2.22);
    const frontLower = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.06, 0.12), drlMat);
    frontLower.position.set(0, 0.34, 2.20);
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.10, 0.10), tailLightMat);
    tailBar.position.set(0, 0.68, -2.22);
    const underNeon = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.03, 4.00), neonCyan);
    underNeon.position.set(0, 0.16, 0);
    bodyPivot.add(core, bubble, frontBar, frontLower, tailBar, underNeon);
    addMirrors(0.90, 0.88, 0.56);
    addDiffuserAndExhaust(-2.21, true);
    addWheels([[-1.00, 1.34], [1.00, 1.34], [-1.00, -1.32], [1.00, -1.32]], 0.44, 0.34, 0, true);

  } else if (carType === 'drift') {
    // 爆龜寬體甩尾跑車 Drift
    const core = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.48, 4.38), paintMat);
    core.position.set(0, 0.48, 0);
    const under = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.04, 4.24), neonCyan);
    under.position.set(0, 0.16, 0);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.18, 1.56), carbonMat);
    hood.position.set(0, 0.72, 1.30); hood.rotation.x = 0.12;
    const intercooler = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.24, 0.14), chromeMat);
    intercooler.position.set(0, 0.32, 2.18);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.48, 1.66), glassMat);
    cabin.position.set(0, 0.98, -0.15);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.09, 1.34), paintMat);
    roof.position.set(0, 1.22, -0.18);
    const highWing = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.08, 0.48), carbonMat);
    highWing.position.set(0, 1.54, -1.98); highWing.rotation.x = 0.14;
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.11, 0.08), tailLightMat);
    tailBar.position.set(0, 0.64, -2.20);
    bodyPivot.add(core, under, hood, intercooler, cabin, roof, highWing, tailBar);
    for (const s of [-1, 1]) {
      const fender = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.30, 3.60), paintMat);
      fender.position.set(s * 1.02, 0.42, 0);
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.22), rimMat);
      st.position.set(s * 0.56, 1.12, -1.92);
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.14), headLightMat);
      hl.position.set(s * 0.64, 0.60, 2.18);
      bodyPivot.add(fender, st, hl);
    }
    addMirrors(0.94, 0.92, 0.50);
    addDiffuserAndExhaust(-2.19, true);
    addWheels([[-1.08, 1.32], [1.08, 1.32], [-1.10, -1.28], [1.10, -1.28]], 0.43, 0.39, 0.16);

  } else {
    // GT3 賽道版
    const core = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.46, 4.38), paintMat);
    core.position.set(0, 0.48, 0);
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.06, 0.48), carbonMat);
    splitter.position.set(0, 0.18, 2.14);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.24, 1.56), paintMat);
    hood.position.set(0, 0.66, 1.32); hood.rotation.x = 0.16;
    const hoodVent = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.05, 0.46), carbonMat);
    hoodVent.position.set(0, 0.76, 1.35); hoodVent.rotation.x = 0.16;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.48, 1.76), glassMat);
    cabin.position.set(0, 0.96, -0.08);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.10, 1.34), paintMat);
    roof.position.set(0, 1.19, -0.18);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.08, 0.46), carbonMat);
    wing.position.set(0, 1.38, -1.96);
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.10, 0.08), tailLightMat);
    tailBar.position.set(0, 0.66, -2.20);
    bodyPivot.add(core, splitter, hood, hoodVent, cabin, roof, wing, tailBar);
    for (const s of [-1, 1]) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.60, 0.24), carbonMat);
      st.position.set(s * 0.48, 1.08, -1.86); st.rotation.x = -0.22;
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.12, 16), headLightMat);
      hl.rotation.x = Math.PI / 2 - 0.2; hl.position.set(s * 0.64, 0.64, 2.08);
      const endPlate = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.50), paintMat);
      endPlate.position.set(s * 1.11, 1.38, -1.96);
      bodyPivot.add(st, hl, endPlate);
    }
    addMirrors(0.88, 0.92, 0.54);
    addDiffuserAndExhaust(-2.19, true);
    addWheels([[-1.00, 1.32], [1.00, 1.32], [-1.04, -1.28], [1.04, -1.28]], 0.43, 0.37);
  }

  g.userData = { bodyPivot, flameL, flameR };
  return g;
}