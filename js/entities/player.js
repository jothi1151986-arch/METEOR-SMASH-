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
    this.invulnerableTimer = CONFIG.PLAYER.INVULNERABLE_TIME;
    this.thrusting = false;
  }

  update(dt, input, bounds) {
    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= dt;

    if (input.left) this.angle -= CONFIG.PLAYER.ROTATION_SPEED * dt;
    if (input.right) this.angle += CONFIG.PLAYER.ROTATION_SPEED * dt;

    this.thrusting = input.thrust;
    if (this.thrusting) {
      this.vx += Math.cos(this.angle) * CONFIG.PLAYER.THRUST * dt;
      this.vy += Math.sin(this.angle) * CONFIG.PLAYER.THRUST * dt;
    }

    // Clamp max speed
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > CONFIG.PLAYER.MAX_SPEED) {
      const scale = CONFIG.PLAYER.MAX_SPEED / speed;
      this.vx *= scale;
      this.vy *= scale;
    }

    // Apply frame-rate-independent damping
    const damping = Math.pow(CONFIG.PLAYER.FRICTION, dt * 60);
    this.vx *= damping;
    this.vy *= damping;

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (CONFIG.FEATURES.SCREEN_WRAP) {
      this._wrap(bounds);
    }
  }

  canFire() {
    return this.fireCooldown <= 0;
  }

  markFired() {
    this.fireCooldown = CONFIG.PLAYER.FIRE_COOLDOWN;
  }

  isInvulnerable() {
    return this.invulnerableTimer > 0;
  }

  _wrap(bounds) {
    if (this.x < -this.radius) this.x = bounds.width + this.radius;
    else if (this.x > bounds.width + this.radius) this.x = -this.radius;
    if (this.y < -this.radius) this.y = bounds.height + this.radius;
    else if (this.y > bounds.height + this.radius) this.y = -this.radius;
  }

  draw(ctx) {
    // Blink while invulnerable
    if (this.invulnerableTimer > 0 && Math.floor(this.invulnerableTimer * 12) % 2 === 0) {
      return;
    }

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Thruster flame
    if (this.thrusting) {
      const flameLen = 14 + Math.random() * 10;
      ctx.beginPath();
      ctx.moveTo(-10, -5);
      ctx.lineTo(-10 - flameLen, 0);
      ctx.lineTo(-10, 5);
      ctx.closePath();
      ctx.fillStyle = "#ffb830";
      ctx.fill();
    }

    // Ship hull
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-13, -11);
    ctx.lineTo(-8, 0);
    ctx.lineTo(-13, 11);
    ctx.closePath();

    ctx.fillStyle = "#0b1730";
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = "#38f3ff";
    ctx.shadowColor = "#38f3ff";
    ctx.shadowBlur = 10;
    ctx.stroke();

    ctx.restore();
  }
}
