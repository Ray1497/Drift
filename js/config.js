// js/config.js — 共用設定、車輛與賽道參數
export const FIREBASE_URL = 'https://gun-game-ff6a6-default-rtdb.firebaseio.com';
export const HUB_URL = 'https://ray1497.github.io/game67/';

export const GAME_URLS = {
  gun: 'https://ray1497.github.io/gun-game/',
  drift: 'https://ray1497.github.io/Drift/',
  rhythm: 'https://ray1497.github.io/Rhythm/'
};

// 取得雲端帳號（支援網址 ?user= 與 localStorage）
export function getCloudUser() {
  const params = new URLSearchParams(window.location.search);
  const u = (params.get('user') || localStorage.getItem('hub_user') || '')
    .trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
  if (u) localStorage.setItem('hub_user', u);
  return u;
}

// 車輛塗裝與性能預設
export const CAR_PRESETS = [
  {
    id: 'neon_gt',
    name: 'Neon GT-R',
    bodyColor: 0x00d2ff,
    accentColor: 0xff2e63,
    topSpeed: 68,
    accel: 34,
    driftGrip: 0.92,
    handling: 2.35,
    cost: 0,
    spoilerHeight: 0.45
  },
  {
    id: 'crimson_rx',
    name: 'Crimson RX-7',
    bodyColor: 0xff2e63,
    accentColor: 0xffeb3b,
    topSpeed: 71,
    accel: 36,
    driftGrip: 0.89,
    handling: 2.55,
    cost: 150,
    spoilerHeight: 0.58
  },
  {
    id: 'emerald_viper',
    name: 'Emerald Viper',
    bodyColor: 0x00e676,
    accentColor: 0x00ffff,
    topSpeed: 74,
    accel: 38,
    driftGrip: 0.91,
    handling: 2.45,
    cost: 280,
    spoilerHeight: 0.50
  },
  {
    id: 'gold_valkyrie',
    name: 'Solar Valkyrie',
    bodyColor: 0xffb300,
    accentColor: 0xffffff,
    topSpeed: 78,
    accel: 41,
    driftGrip: 0.90,
    handling: 2.65,
    cost: 420,
    spoilerHeight: 0.65
  }
];

// 賽道設定
export const TRACK_PRESETS = [
  {
    id: 'cyber_loop',
    name: '霓虹都會環線',
    laps: 3,
    roadWidth: 22,
    skyColor: 0x060913,
    fogColor: 0x0a1026,
    neonColor: 0x00ffff
  },
  {
    id: 'sunset_bay',
    name: '落日海灣彎道',
    laps: 3,
    roadWidth: 20,
    skyColor: 0x1a0b2e,
    fogColor: 0x2d142c,
    neonColor: 0xff9f43
  }
];