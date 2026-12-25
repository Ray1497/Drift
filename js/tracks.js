// js/tracks.js — Three.js 3D 賽道建模與路徑資料
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

export function buildTrack(scene, trackPreset) {
  const isSunset = trackPreset.id === 'sunset_bay';

  // 封閉曲線控制點（X, Z）
  const rawPts = isSunset
    ? [
        [0, 0], [0, -140], [70, -220], [190, -210],
        [240, -100], [160, -20], [190, 90], [110, 170],
        [-20, 140], [-30, 60]
      ]
    : [
        [0, 0], [0, -150], [90, -230], [210, -200],
        [240, -80], [150, 20], [170, 130], [70, 190],
        [-40, 130], [-20, 50]
      ];

  const curvePts = rawPts.map(([x, z]) => new THREE.Vector3(x, 0, z));
  const curve = new THREE.CatmullRomCurve3(curvePts, true, 'catmullrom', 0.5);
  const samples = 260;
  const roadW = trackPreset.roadWidth || 22;
  const halfW = roadW / 2;

  const group = new THREE.Group();
  const trackPoints = [];

  // 地板草地/城市基座
  const groundMat = new THREE.MeshStandardMaterial({
    color: isSunset ? 0x160f29 : 0x050814,
    roughness: 0.95,
    metalness: 0.05
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.15;
  ground.receiveShadow = true;
  group.add(ground);

  // 建立路面與護欄頂點
  const positions = [];
  const uvs = [];
  const indices = [];

  const leftRailPts = [];
  const rightRailPts = [];

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const pt = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 1, 0)).normalize();

    const pL = pt.clone().addScaledVector(right, -halfW);
    const pR = pt.clone().addScaledVector(right, halfW);

    positions.push(pL.x, 0.02, pL.z, pR.x, 0.02, pR.z);
    uvs.push(0, t * 40, 1, t * 40);

    if (i < samples) {
      const a = i * 2, b = i * 2 + 1, c = i * 2 + 2, d = i * 2 + 3;
      indices.push(a, c, b, b, c, d);
      trackPoints.push({ x: pt.x, z: pt.z, tx: tangent.x, tz: tangent.z, t });
    }

    leftRailPts.push(pt.clone().addScaledVector(right, -(halfW + 0.6)).add(new THREE.Vector3(0, 0.7, 0)));
    rightRailPts.push(pt.clone().addScaledVector(right, halfW + 0.6).add(new THREE.Vector3(0, 0.7, 0)));
  }

  // 柏油路面
  const roadGeo = new THREE.BufferGeometry();
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  roadGeo.setIndex(indices);
  roadGeo.computeVertexNormals();

  const roadMat = new THREE.MeshStandardMaterial({
    color: 0x1e2436,
    roughness: 0.78,
    metalness: 0.15
  });
  const roadMesh = new THREE.Mesh(roadGeo, roadMat);
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // 霓虹護欄光條
  const railMat = new THREE.MeshBasicMaterial({ color: trackPreset.neonColor });
  const lRailGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leftRailPts, true), samples, 0.22, 6, true);
  const rRailGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rightRailPts, true), samples, 0.22, 6, true);
  group.add(new THREE.Mesh(lRailGeo, railMat));
  group.add(new THREE.Mesh(rRailGeo, railMat));

  // 起終點線與發光拱門
  const startPt = curve.getPointAt(0);
  const startTan = curve.getTangentAt(0).normalize();
  const startAngle = Math.atan2(startTan.x, startTan.z);

  const archGroup = new THREE.Group();
  archGroup.position.copy(startPt);
  archGroup.rotation.y = startAngle;

  const lineMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(roadW, 3.2),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  lineMesh.rotation.x = -Math.PI / 2;
  lineMesh.position.y = 0.05;
  archGroup.add(lineMesh);

  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.3 });
  const pL = new THREE.Mesh(new THREE.BoxGeometry(1.2, 9, 1.2), pillarMat);
  pL.position.set(-halfW - 1.2, 4.5, 0);
  const pR = pL.clone();
  pR.position.x = halfW + 1.2;
  const topBar = new THREE.Mesh(
    new THREE.BoxGeometry(roadW + 3.6, 1.6, 1.4),
    new THREE.MeshBasicMaterial({ color: trackPreset.neonColor })
  );
  topBar.position.set(0, 8.8, 0);
  archGroup.add(pL, pR, topBar);
  group.add(archGroup);

  // 周邊夜景大樓 / 裝飾燈柱
  const bldgMat = new THREE.MeshStandardMaterial({
    color: isSunset ? 0x261738 : 0x0b1224,
    roughness: 0.6,
    metalness: 0.35
  });
  const winMat = new THREE.MeshBasicMaterial({ color: trackPreset.neonColor, transparent: true, opacity: 0.45 });

  for (let i = 0; i < 65; i++) {
    const t = i / 65;
    const pt = curve.getPointAt(t);
    const tan = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize();
    const side = i % 2 === 0 ? 1 : -1;
    const dist = halfW + 18 + (i % 4) * 14;

    const pos = pt.clone().addScaledVector(right, side * dist);
    const w = 10 + (i * 7) % 14;
    const h = 16 + (i * 19) % 52;
    const d = 10 + (i * 11) % 14;

    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bldgMat);
    b.position.set(pos.x, h / 2 - 0.15, pos.z);
    group.add(b);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.5, d + 0.2), winMat);
    stripe.position.set(pos.x, h - 2.5, pos.z);
    group.add(stripe);
  }

  scene.add(group);

  // 計算車輛與賽道中心線的最近距離與進度
  function getNearest(x, z) {
    let bestIdx = 0;
    let bestDistSq = Infinity;
    for (let i = 0; i < trackPoints.length; i++) {
      const dx = x - trackPoints[i].x;
      const dz = z - trackPoints[i].z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestIdx = i;
      }
    }
    return {
      point: trackPoints[bestIdx],
      dist: Math.sqrt(bestDistSq),
      halfW
    };
  }

  return {
    group,
    startPos: { x: startPt.x, z: startPt.z },
    startYaw: Math.atan2(-startTan.x, -startTan.z), // 車頭朝 -Z
    getNearest,
    halfW
  };
}