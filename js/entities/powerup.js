/**
 * Collectible sci-fi power-ups dropped by destroyed meteors (Phase 12).
 */
export const POWERUP_TYPES = {
  shield: {
    id: "shield",
    label: "SHIELD",
    short: "SHD",
    color: "#38f3ff",
    duration: 6,
  },
  overdrive: {
    id: "overdrive",
    label: "OVERDRIVE",
    short: "OVR",
    color: "#ffb830",
    duration: 7,
  },
  triple: {
    id: "triple",
    label: "TRI-BOOST",
    short: "TRI",
    color: "#d37bff",
    duration: 7,
  },
  repair: {
    id: "repair",
    label: "+30 HP",
    short: "HP+",
    color: "#19f0a2",
    duration: 0,
  },
};

export const POWERUP_KEYS = Object.keys(POWERUP_TYPES);

export class PowerUp {
  constructor(x, y, type = null) {
    this.type = type && POWERUP_TYPES[type]
      ? type
      : POWERUP_KEYS[Math.floor(Math.random() * POWERUP_KEYS.length)];
    this.spec = POWERUP_TYPES[this.type];
    this.x = x;
    this.y = y;
    this.radius = 14;
    this.vy = 28 + Math.random() * 18;
    this.vx = (Math.random() - 0.5) * 26;
    this.life = 10;
    this.age = 0;
  }

  update(dt, bounds) {
    this.age += dt;
    this.life -= dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (this.x < this.radius) {
      this.x = this.radius;
      this.vx = Math.abs(this.vx);
    } else if (this.x > bounds.width - this.radius) {
      this.x = bounds.width - this.radius;
      this.vx = -Math.abs(this.vx);
    }
    if (this.y > bounds.height + this.radius) {
      this.life = 0;
    }
  }

  get expired() {
    return this.life <= 0;
  }

  draw(ctx) {
    const pulse = 1 + Math.sin(this.age * 7) * 0.14;
    const alpha = this.life < 2.5 ? 0.5 + 0.5 * Math.sin(this.age * 18) : 1;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(pulse, pulse);
    ctx.globalAlpha = alpha;

    // Outer glowing halo
    ctx.shadowColor = this.spec.color;
    ctx.shadowBlur = 16;
    ctx.strokeStyle = this.spec.color;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = "rgba(8, 16, 36, 0.88)";
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner icon label
    ctx.shadowBlur = 0;
    ctx.fillStyle = this.spec.color;
    ctx.font = '700 8px "Consolas", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(this.spec.short, 0, 0.5);

    ctx.restore();
  }
}
