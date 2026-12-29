import { CONFIG } from "../config.js";

export const METEOR_TYPES = {
  rock: {
    fill: "#222738",
    stroke: "#8ea0c8",
    crater: "rgba(10, 14, 24, 0.55)",
    glow: null,
    particleColor: "#b8c7e0",
    scoreMult: 1,
  },
  ice: {
    fill: "#16354d",
    stroke: "#7bf6ff",
    crater: "rgba(190, 248, 255, 0.25)",
    glow: "#38f3ff",
    particleColor: "#7bf6ff",
    scoreMult: 1.2,
  },
  lava: {
    fill: "#3b1c1f",
    stroke: "#ff7b3b",
    crater: "rgba(255, 184, 48, 0.45)",
    glow: "#ff5a1f",
    particleColor: "#ffb830",
    scoreMult: 1.35,
  },
  crystal: {
    fill: "#2b1c47",
    stroke: "#d37bff",
    crater: "rgba(235, 180, 255, 0.3)",
    glow: "#c85aff",
    particleColor: "#e29cff",
    scoreMult: 1.5,
  },
};

export const METEOR_TYPE_KEYS = Object.keys(METEOR_TYPES);

export class Meteor {
  constructor(x, y, size = "large", type = null, velocity = null) {
    const spec = CONFIG.METEOR.SIZES[size] || CONFIG.METEOR.SIZES.large;
    this.size = size;
    this.type = type && METEOR_TYPES[type] ? type : METEOR_TYPE_KEYS[Math.floor(Math.random() * METEOR_TYPE_KEYS.length)];
    this.style = METEOR_TYPES[this.type];

    this.radius = spec.radius;
    this.maxHp = spec.hp || 1;
    this.hp = this.maxHp;
    this.isBoss = size === "boss";
    this.score = this.isBoss ? spec.score : Math.round(spec.score * this.style.scoreMult);
    this.nextSize = spec.nextSize;
    this.splitCount = spec.splitCount;

    this.x = x;
    this.y = y;

    if (velocity) {
      this.vx = velocity.vx;
      this.vy = velocity.vy;
    } else {
      const angle = Math.random() * Math.PI * 2;
      const speed = spec.speedMin + Math.random() * (spec.speedMax - spec.speedMin);
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
    }

    this.rotation = Math.random() * Math.PI * 2;
    this.rotationSpeed = (Math.random() - 0.5) * 2.2;

    this.vertices = this._generateShape(this.radius, this.type);
    this.craters = this._generateCraters(this.radius);
  }

  _generateShape(radius, type) {
    const count = type === "crystal" ? 6 + Math.floor(Math.random() * 3) : 9 + Math.floor(Math.random() * 5);
    const verts = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const jitter = type === "crystal"
        ? (i % 2 === 0 ? 1.05 + Math.random() * 0.2 : 0.65 + Math.random() * 0.15)
        : 0.72 + Math.random() * 0.42;
      verts.push({ x: Math.cos(a) * radius * jitter, y: Math.sin(a) * radius * jitter });
    }
    return verts;
  }

  _generateCraters(radius) {
    const count = this.size === "large" ? 3 : this.size === "medium" ? 2 : 1;
    const craters = [];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = Math.random() * radius * 0.45;
      craters.push({
        x: Math.cos(a) * dist,
        y: Math.sin(a) * dist,
        r: radius * (0.14 + Math.random() * 0.14),
      });
    }
    return craters;
  }

  update(dt, bounds) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rotation += this.rotationSpeed * dt;

    if (this.x < -this.radius * 1.5) this.x = bounds.width + this.radius * 1.2;
    else if (this.x > bounds.width + this.radius * 1.5) this.x = -this.radius * 1.2;
    if (this.y < -this.radius * 1.5) this.y = bounds.height + this.radius * 1.2;
    else if (this.y > bounds.height + this.radius * 1.5) this.y = -this.radius * 1.2;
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

    ctx.fillStyle = this.style.fill;
    ctx.fill();

    if (this.style.glow) {
      ctx.shadowColor = this.style.glow;
      ctx.shadowBlur = 10;
    }
    ctx.lineWidth = 2;
    ctx.strokeStyle = this.style.stroke;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Surface craters / glowing cracks
    ctx.fillStyle = this.style.crater;
    for (const c of this.craters) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Boss / Titan HP bar rendered upright above the meteor
    if (this.isBoss && this.hp < this.maxHp) {
      const barW = 74;
      const barH = 7;
      const bx = this.x - barW / 2;
      const by = this.y - this.radius - 16;
      const pct = Math.max(0, this.hp / this.maxHp);

      ctx.save();
      ctx.fillStyle = "rgba(6, 12, 28, 0.85)";
      ctx.fillRect(bx, by, barW, barH);
      ctx.fillStyle = "#ff3b7f";
      ctx.fillRect(bx, by, barW * pct, barH);
      ctx.strokeStyle = "#ffb830";
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, barW, barH);
      ctx.restore();
    }
  }
}
