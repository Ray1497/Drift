// js/cars.js — 6 種車款精緻 Three.js 建模（GT3 / Hyper / Drift / EV / Muscle / F1）
export function createCarMesh(colorHex, carType = 'gt3', isGhost = false) {
  const g = new THREE.Group();
  const bodyPivot = new THREE.Group();
  g.add(bodyPivot);

  const paintMat = isGhost
    ? new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.32 })
    : new THREE.MeshPhysicalMaterial({
        color: colorHex,
        metalness: carType === 'ev' ? 0.55 : 0.78,
        roughness: carType === 'muscle' ? 0.28 : 0.16,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05
      });
  const carbonMat = isGhost ? paintMat : new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.32, metalness: 0.65 });
  const glassMat = isGhost ? paintMat : new THREE.MeshPhysicalMaterial({ color: 0x061018, metalness: 0.2, roughness: 0.05, clearcoat: 1.0 });
  const tireMat = isGhost ? paintMat : new THREE.MeshStandardMaterial({ color: 0x101012, roughness: 0.9, metalness: 0.05 });
  const rimMat = isGhost ? paintMat : new THREE.MeshStandardMaterial({ color: 0x9aa4b2, roughness: 0.22, metalness: 0.92 });
  const caliperMat = isGhost ? paintMat : new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.28, metalness: 0.45 });
  const headLightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xff1e42 });
  const neonCyan = new THREE.MeshBasicMaterial({ color: 0x00ffff });

  function addWheels(positions, radius = 0.43, width = 0.36, camber = 0, rimAccent = false) {
    const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 24);
    tireGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(radius * 0.68, radius * 0.68, width + 0.01, 20);
    rimGeo.rotateZ(Math.PI / 2);
    const spokeGeo = new THREE.BoxGeometry(width + 0.025, radius * 1.25, 0.045);
    const caliperGeo = new THREE.BoxGeometry(width * 0.55, radius * 0.48, 0.14);

    for (const [wx, wz] of positions) {
      const wGroup = new THREE.Group();
      wGroup.position.set(wx, radius, wz);
      wGroup.rotation.z = wx < 0 ? camber : -camber;
      wGroup.add(new THREE.Mesh(tireGeo, tireMat), new THREE.Mesh(rimGeo, rimMat));
      if (!isGhost) {
        for (let i = 0; i < 4; i++) {
          const spoke = new THREE.Mesh(spokeGeo, carbonMat);
          spoke.rotation.x = (i * Math.PI) / 4;
          wGroup.add(spoke);
        }
        if (rimAccent) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.65, 0.025, 8, 20), neonCyan);
          ring.rotation.y = Math.PI / 2;
          ring.position.x = wx < 0 ? -width / 2 : width / 2;
          wGroup.add(ring);
        }
        const cal = new THREE.Mesh(caliperGeo, caliperMat);
        cal.position.set(wx < 0 ? 0.07 : -0.07, 0.05, -radius * 0.35);
        wGroup.add(cal);
      }
      g.add(wGroup);
    }
  }

  const flameGeo = new THREE.ConeGeometry(0.22, 1.7, 10);
  flameGeo.rotateX(-Math.PI / 2);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.9 });
  const flameL = new THREE.Mesh(flameGeo, flameMat.clone());
  const flameR = new THREE.Mesh(flameGeo, flameMat.clone());
  flameL.position.set(-0.46, 0.32, -2.95);
  flameR.position.set(0.46, 0.32, -2.95);
  flameL.visible = false;
  flameR.visible = false;
  bodyPivot.add(flameL, flameR);

  if (carType === 'f1') {
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 2.3), paintMat);
    nose.position.set(0, 0.36, 1.15); nose.rotation.x = 0.06;
    const monocoque = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.42, 2.2), paintMat);
    monocoque.position.set(0, 0.46, -0.55);
    const frontWing = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.08, 0.55), carbonMat);
    frontWing.position.set(0, 0.16, 2.22);
    const airbox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 1.25), paintMat);
    airbox.position.set(0, 0.88, -0.95);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 8, 16, Math.PI), carbonMat);
    halo.rotation.x = Math.PI / 2; halo.position.set(0, 0.78, 0.05);
    const rearWing = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.10, 0.44), carbonMat);
    rearWing.position.set(0, 1.15, -2.02);
    const rearStrut = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.68, 0.22), carbonMat);
    rearStrut.position.set(0, 0.76, -1.92);
    bodyPivot.add(nose, monocoque, frontWing, airbox, halo, rearWing, rearStrut);
    for (const s of [-1, 1]) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 1.65), paintMat);
      sp.position.set(s * 0.62, 0.38, -0.6);
      bodyPivot.add(sp);
    }
    flameL.position.set(0, 0.36, -2.85);
    flameR.position.set(0, 0.36, -2.85);
    addWheels([[-1.08, 1.42], [1.08, 1.42]], 0.42, 0.38);
    addWheels([[-1.12, -1.42], [1.12, -1.42]], 0.48, 0.48);
  } else if (carType === 'hyper') {
    const core = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.38, 4.48), paintMat);
    core.position.set(0, 0.44, 0);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.22, 1.65), paintMat);
    hood.position.set(0, 0.54, 1.42); hood.rotation.x = 0.24;
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.86, 18, 12), glassMat);
    canopy.scale.set(0.95, 0.46, 1.45); canopy.position.set(0, 0.82, 0.02);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.07, 0.42), paintMat);
    wing.position.set(0, 1.16, -2.08);
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.08, 0.08), tailLightMat);
    tailBar.position.set(0, 0.62, -2.25);
    bodyPivot.add(core, hood, canopy, wing, tailBar);
    for (const s of [-1, 1]) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.2), carbonMat);
      st.position.set(s * 0.55, 0.90, -1.96);
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.16), headLightMat);
      hl.position.set(s * 0.68, 0.52, 2.15);
      bodyPivot.add(st, hl);
    }
    addWheels([[-1.04, 1.38], [1.04, 1.38], [-1.08, -1.36], [1.08, -1.36]], 0.44, 0.38);
  } else if (carType === 'muscle') {
    const core = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.58, 4.55), paintMat);
    core.position.set(0, 0.56, 0);
    const longHood = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.18, 1.95), paintMat);
    longHood.position.set(0, 0.86, 1.25);
    const blower = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 0.72), rimMat);
    blower.position.set(0, 1.06, 1.18);
    const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.14, 0.48), carbonMat);
    scoop.position.set(0, 1.22, 1.32);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.52, 1.55), glassMat);
    cabin.position.set(0, 1.08, -0.35);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.10, 1.28), paintMat);
    roof.position.set(0, 1.35, -0.35);
    bodyPivot.add(core, longHood, blower, scoop, cabin, roof);
    for (const s of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.12), headLightMat);
      hl.position.set(s * 0.66, 0.64, 2.26);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.10), tailLightMat);
      tl.position.set(s * 0.62, 0.64, -2.26);
      bodyPivot.add(hl, tl);
    }
    addWheels([[-1.0, 1.36], [1.0, 1.36]], 0.44, 0.36);
    addWheels([[-1.04, -1.32], [1.04, -1.32]], 0.48, 0.44);
  } else if (carType === 'ev') {
    const core = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.50, 4.38), paintMat);
    core.position.set(0, 0.50, 0);
    const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.92, 18, 12), glassMat);
    bubble.scale.set(0.96, 0.48, 1.55); bubble.position.set(0, 0.92, -0.05);
    const frontBar = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.09, 0.10), neonCyan);
    frontBar.position.set(0, 0.62, 2.20);
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.10, 0.10), tailLightMat);
    tailBar.position.set(0, 0.68, -2.20);
    bodyPivot.add(core, bubble, frontBar, tailBar);
    addWheels([[-0.99, 1.34], [0.99, 1.34], [-0.99, -1.32], [0.99, -1.32]], 0.44, 0.34, 0, true);
  } else if (carType === 'drift') {
    const core = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.48, 4.35), paintMat);
    core.position.set(0, 0.48, 0);
    const under = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.05, 4.2), neonCyan);
    under.position.set(0, 0.16, 0);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.18, 1.55), carbonMat);
    hood.position.set(0, 0.72, 1.30); hood.rotation.x = 0.12;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.48, 1.65), glassMat);
    cabin.position.set(0, 0.98, -0.15);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.09, 1.32), paintMat);
    roof.position.set(0, 1.22, -0.18);
    const highWing = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.08, 0.48), carbonMat);
    highWing.position.set(0, 1.52, -1.98); highWing.rotation.x = 0.14;
    bodyPivot.add(core, under, hood, cabin, roof, highWing);
    for (const s of [-1, 1]) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.74, 0.22), rimMat);
      st.position.set(s * 0.56, 1.12, -1.92);
      bodyPivot.add(st);
    }
    addWheels([[-1.04, 1.32], [1.04, 1.32], [-1.06, -1.28], [1.06, -1.28]], 0.43, 0.38, 0.14);
  } else {
    const core = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.46, 4.35), paintMat);
    core.position.set(0, 0.48, 0);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.24, 1.55), paintMat);
    hood.position.set(0, 0.66, 1.32); hood.rotation.x = 0.16;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.48, 1.75), glassMat);
    cabin.position.set(0, 0.96, -0.08);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.10, 1.32), paintMat);
    roof.position.set(0, 1.19, -0.18);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.08, 0.46), carbonMat);
    wing.position.set(0, 1.36, -1.96);
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.10, 0.08), tailLightMat);
    tailBar.position.set(0, 0.66, -2.18);
    bodyPivot.add(core, hood, cabin, roof, wing, tailBar);
    for (const s of [-1, 1]) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 0.24), carbonMat);
      st.position.set(s * 0.48, 1.06, -1.86); st.rotation.x = -0.22;
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.12, 16), headLightMat);
      hl.rotation.x = Math.PI / 2 - 0.2; hl.position.set(s * 0.64, 0.64, 2.08);
      bodyPivot.add(st, hl);
    }
    addWheels([[-0.98, 1.32], [0.98, 1.32], [-1.02, -1.28], [1.02, -1.28]], 0.43, 0.36);
  }

  g.userData = { bodyPivot, flameL, flameR };
  return g;
}