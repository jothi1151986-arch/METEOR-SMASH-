import { CONFIG } from "../config.js";

export class Bullet {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    this.vx = Math.cos(angle) * CONFIG.BULLET.SPEED;
    this.vy = Math.sin(angle) * CONFIG.BULLET.SPEED;
    this.radius = CONFIG.BULLET.RADIUS;
    this.life = CONFIG.BULLET.LIFETIME;
  }

  update(dt, bounds) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;

    if (CONFIG.FEATURES.SCREEN_WRAP) {
      if (this.x < 0) this.x += bounds.width;
      else if (this.x > bounds.width) this.x -= bounds.width;
      if (this.y < 0) this.y += bounds.height;
      else if (this.y > bounds.height) this.y -= bounds.height;
    }
  }

  get expired() {
    return this.life <= 0;
  }

  draw(ctx) {
    ctx.save();
    ctx.fillStyle = "#38f3ff";
    ctx.shadowColor = "#38f3ff";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
