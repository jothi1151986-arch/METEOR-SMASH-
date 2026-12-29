/**
 * Glowing spark / debris particle rendered as a velocity-aligned streak (Phase 8).
 */
export class Particle {
  constructor(x, y, color = "#ffb830", speed = 140, life = 0.55) {
    const angle = Math.random() * Math.PI * 2;
    const vel = (0.3 + Math.random() * 0.7) * speed;
    this.x = x;
    this.y = y;
    this.vx = Math.cos(angle) * vel;
    this.vy = Math.sin(angle) * vel;
    this.color = color;
    this.life = life * (0.6 + Math.random() * 0.5);
    this.maxLife = this.life;
    this.size = 1.5 + Math.random() * 2.5;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vx *= 0.96;
    this.vy *= 0.96;
    this.life -= dt;
  }

  get dead() {
    return this.life <= 0;
  }

  draw(ctx) {
    const alpha = Math.max(0, this.life / this.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = this.color;
    ctx.lineWidth = this.size * 0.85;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x - this.vx * 0.032, this.y - this.vy * 0.032);
    ctx.stroke();

    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
