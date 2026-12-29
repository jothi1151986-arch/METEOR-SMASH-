/**
 * Floating score popup displayed when a meteor is destroyed (Phase 9).
 */
export class FloatingText {
  constructor(x, y, text, color = "#ffb830") {
    this.x = x;
    this.y = y;
    this.vy = -48;
    this.text = text;
    this.color = color;
    this.life = 0.75;
    this.maxLife = 0.75;
  }

  update(dt) {
    this.y += this.vy * dt;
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
    ctx.font = '700 16px "Orbitron", "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 10;
    ctx.fillStyle = this.color;
    ctx.fillText(this.text, this.x, this.y);
    ctx.restore();
  }
}
