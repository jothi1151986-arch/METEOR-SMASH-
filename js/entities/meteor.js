import { CONFIG } from "../config.js";

export class Meteor {
  constructor(x, y, size = "large") {
    const spec = CONFIG.METEOR.SIZES[size] || CONFIG.METEOR.SIZES.large;
    this.size = size;
    this.radius = spec.radius;
    this.score = spec.score;
    this.nextSize = spec.nextSize;
    this.splitCount = spec.splitCount;

    this.x = x;
    this.y = y;

    const angle = Math.random() * Math.PI * 2;
    const speed = spec.speedMin + Math.random() * (spec.speedMax - spec.speedMin);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;

    this.rotation = Math.random() * Math.PI * 2;
    this.rotationSpeed = (Math.random() - 0.5) * 1.8;

    this.vertices = this._generateShape(this.radius);
  }

  _generateShape(radius) {
    const count = 9 + Math.floor(Math.random() * 5);
    const verts = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const jitter = 0.72 + Math.random() * 0.42;
      verts.push({ x: Math.cos(a) * radius * jitter, y: Math.sin(a) * radius * jitter });
    }
    return verts;
  }

  update(dt, bounds) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rotation += this.rotationSpeed * dt;

    if (this.x < -this.radius) this.x = bounds.width + this.radius;
    else if (this.x > bounds.width + this.radius) this.x = -this.radius;
    if (this.y < -this.radius) this.y = bounds.height + this.radius;
    else if (this.y > bounds.height + this.radius) this.y = -this.radius;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    ctx.beginPath();
    this.vertices.forEach((v, idx) => {
      if (idx === 0) ctx.moveTo(v.x, v.y);
      else ctx.lineTo(v.x, v.y);
    });
    ctx.closePath();

    ctx.fillStyle = "#192038";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = this.size === "large" ? "#8ea0c8" : this.size === "medium" ? "#ffb830" : "#ff6b6b";
    ctx.stroke();

    ctx.restore();
  }
}
