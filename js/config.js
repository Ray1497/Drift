export const TOTAL_LAPS = 3;
export const TRACK_WIDTH = 15;
export const SAMPLES = 320;
export const FIREBASE_URL = 'https://gun-game-ff6a6-default-rtdb.firebaseio.com';
export const CAR_COLORS = [0x00ffff, 0xff3f34, 0xffeb3b, 0xa55eea];
export const CAR_CSS = ['#00ffff', '#ff3f34', '#ffeb3b', '#a55eea'];

export const PAINT_PALETTE = [
  { id: 'default', label: '原廠', hex: null },
  { id: 'red', label: '賽道紅', hex: 0xe11d48 },
  { id: 'purple', label: '午夜紫', hex: 0x7c3aed },
  { id: 'silver', label: '電鍍銀', hex: 0xcbd5e1 },
  { id: 'black', label: '消光黑', hex: 0x1e293b },
  { id: 'cyan', label: '極光青', hex: 0x06b6d4 },
  { id: 'orange', label: '烈焰橘', hex: 0xf97316 }
];

export const CARS = {
  gt3: { name: 'GT3 賽道版', color: 0x00ffff, launch: 32, accel: 25, maxSpd: 45, nitroSpd: 63, grip: 2.25, brake: 30, driftTurn: 2.9, driftGain: 26, stats: { '起步': 78, '加速': 78, '極速': 82, '抓地': 84, '煞車': 85 } },
  hyper: { name: '極速超跑 Hyper', color: 0xff2e63, launch: 30, accel: 27, maxSpd: 51, nitroSpd: 72, grip: 1.95, brake: 26, driftTurn: 2.6, driftGain: 22, stats: { '起步': 74, '加速': 86, '極速': 99, '抓地': 72, '煞車': 76 } },
  drift: { name: '甩尾跑車 Drift', color: 0xffeb3b, launch: 29, accel: 23, maxSpd: 43, nitroSpd: 62, grip: 1.75, brake: 28, driftTurn: 3.45, driftGain: 40, stats: { '起步': 72, '加速': 72, '極速': 76, '抓地': 64, '煞車': 80 } },
  ev: { name: '電動猛獸 EV-X', color: 0x00e676, launch: 46, accel: 31, maxSpd: 44, nitroSpd: 64, grip: 2.15, brake: 33, driftTurn: 2.8, driftGain: 28, stats: { '起步': 99, '加速': 95, '極速': 79, '抓地': 80, '煞車': 90 } },
  muscle: { name: '美式肌肉車', color: 0xff6b2b, launch: 38, accel: 30, maxSpd: 47, nitroSpd: 66, grip: 1.65, brake: 23, driftTurn: 2.7, driftGain: 30, stats: { '起步': 88, '加速': 92, '極速': 88, '抓地': 58, '煞車': 68 } },
  f1: { name: '方程式 F1', color: 0xa55eea, launch: 40, accel: 29, maxSpd: 49, nitroSpd: 69, grip: 2.65, brake: 40, driftTurn: 3.2, driftGain: 24, stats: { '起步': 90, '加速': 90, '極速': 94, '抓地': 99, '煞車': 99 } }
};

export const ACHIEVEMENTS = [
  { id: 'speed300', label: '⚡ 極速破 250 km/h' },
  { id: 'perfect_start', label: '🚀 觸發完美起步' },
  { id: 'clean_race', label: '🛡 零撞牆完賽' },
  { id: 'win_1', label: '🏆 拿下冠軍' }
];

export const TRACK_DEFS = {
  neon: { day: false, theme: 'neon', pts: [[0, 0], [0, -70], [45, -100], [105, -75], [115, -10], [70, 20], [85, 75], [30, 95], [-15, 55]] },
  coast: { day: true, theme: 'coast', pts: [[0, 0], [0, -65], [-55, -90], [-105, -45], [-80, 15], [-115, 70], [-55, 110], [20, 85], [15, 40]] },
  desert: { day: true, theme: 'desert', pts: [[0, 0], [0, -72], [58, -104], [116, -68], [108, -8], [122, 54], [74, 108], [6, 86], [-24, 42]] }
};