import { CONFIG } from "../config.js";

/**
 * Glowing laser projectile fired by the player's warship (Phase 5).
 */
export class Bullet {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.vx = Math.cos(angle) * CONFIG.BULLET.SPEED;
    this.vy = Math.sin(angle) * CONFIG.BULLET.SPEED;
    this.radius = CONFIG.BULLET.RADIUS + 1;
    this.length = 22;
    this.life = CONFIG.BULLET.LIFETIME;
    this.age = 0;
  }

  update(dt, bounds) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
    this.age += dt;

    // Remove laser cleanly once it leaves the arena
    if (
      this.x < -this.length ||
      this.x > bounds.width + this.length ||
      this.y < -this.length ||
      this.y > bounds.height + this.length
    ) {
      this.life = 0;
    }
  }

  get expired() {
    return this.life <= 0;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Outer neon laser aura
    const grad = ctx.createLinearGradient(-this.length, 0, 4, 0);
    grad.addColorStop(0, "rgba(56, 243, 255, 0)");
    grad.addColorStop(0.55, "rgba(56, 243, 255, 0.85)");
    grad.addColorStop(1, "#ffffff");

    ctx.strokeStyle = grad;
    ctx.lineWidth = 5.5;
    ctx.lineCap = "round";
    ctx.shadowColor = "#38f3ff";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(-this.length, 0);
    ctx.lineTo(3, 0);
    ctx.stroke();

    // Hot white inner beam
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#f2ffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-this.length * 0.55, 0);
    ctx.lineTo(3, 0);
    ctx.stroke();

    ctx.restore();
  }
}
