// js/network.js — PeerJS 多人對戰連線管理
export class DriftNetwork {
  constructor(mode, roomCode, onOpponentData) {
    this.mode = mode;
    this.roomCode = roomCode;
    this.onOpponentData = onOpponentData;
    this.peer = null;
    this.conn = null;
    this.myId = 'd_' + Math.random().toString(36).slice(2, 7);
    this.lastSendMs = 0;

    if (mode !== 'solo' && roomCode && typeof Peer !== 'undefined') {
      this.init();
    }
  }

  init() {
    this.peer = this.mode === 'host'
      ? new Peer('drift3d-' + this.roomCode)
      : new Peer();

    this.peer.on('open', () => {
      if (this.mode === 'join') {
        this.conn = this.peer.connect('drift3d-' + this.roomCode);
        this.conn.on('data', d => this.onOpponentData(d));
      }
    });

    this.peer.on('connection', c => {
      this.conn = c;
      c.on('data', d => this.onOpponentData(d));
    });
  }

  sendState(nowMs, state) {
    if (!this.conn || !this.conn.open) return;
    if (nowMs - this.lastSendMs < 45) return; // 約 22Hz 節流避免塞爆
    this.lastSendMs = nowMs;
    this.conn.send({ id: this.myId, ...state });
  }

  destroy() {
    if (this.peer) {
      try { this.peer.destroy(); } catch {}
      this.peer = null;
    }
    this.conn = null;
  }
}