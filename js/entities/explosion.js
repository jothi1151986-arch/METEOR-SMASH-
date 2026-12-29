/**
 * Expanding shockwave ring and core flash explosion effect (Phase 7).
 */
export class Explosion {
  constructor(x, y, radius = 36, color = "#ffb830") {
    this.x = x;
    this.y = y;
    this.maxRadius = radius * 1.65;
    this.color = color;
    this.life = 0.36;
    this.maxLife = 0.36;
  }

  update(dt) {
    this.life -= dt;
  }

  get dead() {
    return this.life <= 0;
  }

  draw(ctx) {
    const progress = 1 - Math.max(0, this.life / this.maxLife);
    const alpha = Math.max(0, 1 - progress);
    const ringRadius = this.maxRadius * (0.25 + 0.75 * progress);

    ctx.save();
    ctx.translate(this.x, this.y);

    // Expanding shockwave ring
    ctx.globalAlpha = alpha * 0.9;
    ctx.strokeStyle = this.color;
    ctx.lineWidth = Math.max(1, 5 * (1 - progress));
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Hot inner flash during the first half of the explosion
    if (progress < 0.55) {
      const flashAlpha = (1 - progress / 0.55) * 0.75;
      const flashRadius = this.maxRadius * 0.5 * (1 - progress * 0.5);
      const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, flashRadius);
      grad.addColorStop(0, `rgba(255, 255, 255, ${flashAlpha})`);
      grad.addColorStop(0.5, this.color);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.shadowBlur = 0;
      ctx.globalAlpha = flashAlpha;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, flashRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
