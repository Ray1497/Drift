// js/physics.js — 3D 賽車甩尾物理、側滑與氮氣計算
export class CarPhysics {
  constructor(preset, startPos, startYaw) {
    this.preset = preset;
    this.x = startPos.x;
    this.z = startPos.z;
    this.yaw = startYaw;
    this.vx = 0;
    this.vz = 0;
    this.speed = 0;
    this.steerAngle = 0;
    this.nitro = 100;
    this.isDrifting = false;
    this.isBoosting = false;
  }

  update(dt, keys, track) {
    const p = this.preset;
    const turnInput = (keys.left ? 1 : 0) - (keys.right ? 1 : 0);

    // 氮氣邏輯
    this.isBoosting = !!(keys.nitro && this.nitro > 2 && keys.up);
    if (this.isBoosting) {
      this.nitro = Math.max(0, this.nitro - 38 * dt);
    } else {
      const driftCharge = this.isDrifting ? 22 : 10;
      this.nitro = Math.min(100, this.nitro + driftCharge * dt);
    }

    // 車頭朝 -Z 的單位向量與右側向量
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    const rx = Math.cos(this.yaw);
    const rz = -Math.sin(this.yaw);

    // 將目前速度拆解成「前進分量」與「側滑分量」
    let forwardVel = this.vx * fx + this.vz * fz;
    let lateralVel = this.vx * rx + this.vz * rz;

    // 加減速
    const maxSpd = p.topSpeed * (this.isBoosting ? 1.32 : 1.0);
    if (keys.up) forwardVel += p.accel * (this.isBoosting ? 1.45 : 1.0) * dt;
    else if (keys.down) forwardVel -= p.accel * 1.15 * dt;
    else forwardVel *= Math.pow(0.48, dt);
    forwardVel = Math.max(-22, Math.min(maxSpd, forwardVel));

    // 轉向
    const speedFactor = Math.min(1, Math.abs(forwardVel) / 14);
    this.yaw += turnInput * p.handling * speedFactor * (forwardVel >= 0 ? 1 : -1) * dt;

    // 側滑抓地力（按住空白/Shift 或高速急轉會進入甩尾）
    const grip = (keys.drift || Math.abs(lateralVel) > 6.5) ? p.driftGrip * 0.72 : p.driftGrip;
    lateralVel *= Math.pow(1 - grip * 0.85, dt * 8);
    this.isDrifting = Math.abs(lateralVel) > 4.5 && Math.abs(forwardVel) > 16;

    // 合成世界座標速度
    const nfx = -Math.sin(this.yaw);
    const nfz = -Math.cos(this.yaw);
    const nrx = Math.cos(this.yaw);
    const nrz = -Math.sin(this.yaw);

    this.vx = nfx * forwardVel + nrx * lateralVel;
    this.vz = nfz * forwardVel + nrz * lateralVel;

    this.x += this.vx * dt;
    this.z += this.vz * dt;
    this.speed = forwardVel;

    // 賽道邊界減速
    const near = track.getNearest(this.x, this.z);
    if (near.dist > near.halfW) {
      this.vx *= Math.pow(0.25, dt);
      this.vz *= Math.pow(0.25, dt);
      this.speed *= Math.pow(0.25, dt);
    }

    // 前輪轉向角平滑
    this.steerAngle += (turnInput * 0.42 - this.steerAngle) * dt * 10;

    return { near, turnInput, speedFactor };
  }
}