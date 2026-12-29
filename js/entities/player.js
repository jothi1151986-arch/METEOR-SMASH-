import { CONFIG } from "../config.js";

export class Player {
  constructor(x, y) {
    this.reset(x, y);
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.angle = -Math.PI / 2; // Pointing up
    this.radius = CONFIG.PLAYER.RADIUS;
    this.fireCooldown = 0;
    this.muzzleFlashTimer = 0;
    this.invulnerableTimer = CONFIG.PLAYER.INVULNERABLE_TIME;
    this.thrusting = false;
    this.thrustLevel = 0;
    this.engineTime = 0;
  }

  update(dt, input, bounds) {
    this.engineTime += dt;
    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.muzzleFlashTimer > 0) this.muzzleFlashTimer -= dt;
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= dt;

    // 8-directional input vector (WASD + Arrow keys)
    let moveX = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    let moveY = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    const inputLen = Math.hypot(moveX, moveY);
    this.thrusting = inputLen > 0;

    if (this.thrusting) {
      moveX /= inputLen;
      moveY /= inputLen;

      // Smooth acceleration in the desired direction
      const accel = CONFIG.PLAYER.THRUST * 2.2;
      this.vx += moveX * accel * dt;
      this.vy += moveY * accel * dt;

      // Smoothly rotate warship nose toward movement direction
      const targetAngle = Math.atan2(moveY, moveX);
      let diff = targetAngle - this.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.angle += diff * Math.min(1, dt * 12);
    }

    const targetThrust = this.thrusting ? 1 : 0;
    this.thrustLevel += (targetThrust - this.thrustLevel) * Math.min(1, dt * 12);

    // Clamp max speed
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > CONFIG.PLAYER.MAX_SPEED) {
      const scale = CONFIG.PLAYER.MAX_SPEED / speed;
      this.vx *= scale;
      this.vy *= scale;
    }

    // Apply smooth frame-rate-independent damping
    const damping = Math.pow(this.thrusting ? 0.94 : 0.88, dt * 60);
    this.vx *= damping;
    this.vy *= damping;

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Prevent the warship from leaving the game screen
    this._clampToBounds(bounds);
  }

  canFire() {
    return this.fireCooldown <= 0;
  }

  markFired() {
    this.fireCooldown = CONFIG.PLAYER.FIRE_COOLDOWN;
    this.muzzleFlashTimer = 0.08;
  }

  isInvulnerable() {
    return this.invulnerableTimer > 0;
  }

  _clampToBounds(bounds) {
    const pad = this.radius + 4;
    if (this.x < pad) {
      this.x = pad;
      if (this.vx < 0) this.vx = 0;
    } else if (this.x > bounds.width - pad) {
      this.x = bounds.width - pad;
      if (this.vx > 0) this.vx = 0;
    }

    if (this.y < pad) {
      this.y = pad;
      if (this.vy < 0) this.vy = 0;
    } else if (this.y > bounds.height - pad) {
      this.y = bounds.height - pad;
      if (this.vy > 0) this.vy = 0;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Slight transparency pulse during invulnerability (ship stays visible)
    const invuln = this.invulnerableTimer > 0;
    if (invuln) {
      ctx.globalAlpha = 0.72 + 0.28 * Math.sin(this.engineTime * 18);
    }

    // 1. Dual glowing ion engines (idle glow + afterburner thrust)
    const flicker = 0.85 + Math.sin(this.engineTime * 48) * 0.15;
    const plumeLen = (7 + this.thrustLevel * 22) * flicker;
    const nacelleOffsets = [-7, 7];

    for (const ny of nacelleOffsets) {
      // Outer plasma plume
      const flameGrad = ctx.createLinearGradient(-11, ny, -11 - plumeLen, ny);
      flameGrad.addColorStop(0, this.thrusting ? "#fff6cc" : "#9ff8ff");
      flameGrad.addColorStop(0.35, this.thrusting ? "#ffb830" : "#38f3ff");
      flameGrad.addColorStop(1, "rgba(56, 243, 255, 0)");

      ctx.beginPath();
      ctx.moveTo(-11, ny - 3.2);
      ctx.lineTo(-11 - plumeLen, ny);
      ctx.lineTo(-11, ny + 3.2);
      ctx.closePath();
      ctx.fillStyle = flameGrad;
      ctx.fill();

      // Engine core glow
      ctx.fillStyle = this.thrusting ? "#ffe29a" : "#7bf6ff";
      ctx.beginPath();
      ctx.arc(-11, ny, 2.2 + this.thrustLevel * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Swept armored wings (back layer)
    ctx.beginPath();
    ctx.moveTo(4, -4);
    ctx.lineTo(-8, -16);
    ctx.lineTo(-15, -14);
    ctx.lineTo(-11, -5);
    ctx.lineTo(-11, 5);
    ctx.lineTo(-15, 14);
    ctx.lineTo(-8, 16);
    ctx.lineTo(4, 4);
    ctx.closePath();

    ctx.fillStyle = "#0e1d3b";
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = "#38f3ff";
    ctx.stroke();

    // Wingtip accent lights
    const tipPulse = 0.65 + 0.35 * Math.sin(this.engineTime * 10);
    ctx.fillStyle = `rgba(255, 59, 127, ${tipPulse})`;
    ctx.beginPath();
    ctx.arc(-12, -14, 1.8, 0, Math.PI * 2);
    ctx.arc(-12, 14, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // 3. Engine nacelles
    ctx.fillStyle = "#162a52";
    ctx.strokeStyle = "#66d9ff";
    ctx.lineWidth = 1.2;
    for (const ny of nacelleOffsets) {
      ctx.beginPath();
      ctx.rect(-12, ny - 3, 11, 6);
      ctx.fill();
      ctx.stroke();
    }

    // 4. Main futuristic fuselage
    const hullGrad = ctx.createLinearGradient(20, 0, -14, 0);
    hullGrad.addColorStop(0, "#1c386e");
    hullGrad.addColorStop(0.55, "#0d1b38");
    hullGrad.addColorStop(1, "#071024");

    ctx.beginPath();
    ctx.moveTo(21, 0);
    ctx.lineTo(8, -6);
    ctx.lineTo(-10, -7);
    ctx.lineTo(-14, 0);
    ctx.lineTo(-10, 7);
    ctx.lineTo(8, 6);
    ctx.closePath();

    ctx.fillStyle = hullGrad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#38f3ff";
    ctx.shadowColor = "#38f3ff";
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 5. Glowing cockpit canopy
    const canopyGrad = ctx.createRadialGradient(5, -1, 1, 3, 0, 7);
    canopyGrad.addColorStop(0, "#e6ffff");
    canopyGrad.addColorStop(0.45, "#38f3ff");
    canopyGrad.addColorStop(1, "#0f4f7a");

    ctx.beginPath();
    ctx.ellipse(3, 0, 6.2, 2.8, 0, 0, Math.PI * 2);
    ctx.fillStyle = canopyGrad;
    ctx.fill();

    // 6. Center energy strip along the nose
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(10, 0);
    ctx.strokeStyle = "#ffb830";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // 6b. Laser muzzle flash animation
    if (this.muzzleFlashTimer > 0) {
      const f = this.muzzleFlashTimer / 0.08;
      const r = 6 + f * 9;
      const flashGrad = ctx.createRadialGradient(22, 0, 1, 22, 0, r);
      flashGrad.addColorStop(0, "#ffffff");
      flashGrad.addColorStop(0.4, `rgba(56, 243, 255, ${0.85 * f})`);
      flashGrad.addColorStop(1, "rgba(56, 243, 255, 0)");
      ctx.fillStyle = flashGrad;
      ctx.beginPath();
      ctx.arc(22, 0, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Invulnerability energy shield ring
    if (invuln) {
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 9, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(56, 243, 255, 0.6)";
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }
}
