import { CONFIG } from "../config.js";

/**
 * Animated sci-fi space background system (Phase 2).
 * Renders deep space gradient, drifting nebulae, parallax twinkling stars,
 * detailed planets (including a ringed gas giant), and shooting stars.
 */
export class BackgroundSystem {
  constructor(bounds) {
    this.bounds = bounds;
    this.time = 0;

    this.stars = this._createStarLayers();
    this.nebulae = this._createNebulae();
    this.planets = this._createPlanets();
    this.shootingStars = [];
    this.nextShootingStar = this._randomShootingDelay();
  }

  _createStarLayers() {
    const layers = [
      { count: Math.floor(CONFIG.STARS.COUNT * 0.55), speed: 10, sizeMin: 0.6, sizeMax: 1.3 },
      { count: Math.floor(CONFIG.STARS.COUNT * 0.3),  speed: 24, sizeMin: 1.1, sizeMax: 2.0 },
      { count: Math.floor(CONFIG.STARS.COUNT * 0.15), speed: 46, sizeMin: 1.6, sizeMax: 2.8 },
    ];
    const palette = ["#e8f2ff", "#9fe8ff", "#ffffff", "#ffe2a8", "#c7b8ff"];
    const stars = [];

    for (const layer of layers) {
      for (let i = 0; i < layer.count; i++) {
        stars.push({
          x: Math.random() * this.bounds.width,
          y: Math.random() * this.bounds.height,
          speed: layer.speed * (0.8 + Math.random() * 0.4),
          size: layer.sizeMin + Math.random() * (layer.sizeMax - layer.sizeMin),
          baseAlpha: 0.35 + Math.random() * 0.6,
          twinkleSpeed: 1.2 + Math.random() * 2.8,
          twinklePhase: Math.random() * Math.PI * 2,
          color: palette[Math.floor(Math.random() * palette.length)],
        });
      }
    }
    return stars;
  }

  _createNebulae() {
    const presets = [
      { color: "56, 243, 255", alpha: 0.08, radius: 260 },
      { color: "138, 92, 255", alpha: 0.09, radius: 300 },
      { color: "255, 59, 127", alpha: 0.06, radius: 240 },
      { color: "40, 110, 255", alpha: 0.08, radius: 280 },
    ];
    return presets.map((p) => ({
      ...p,
      x: Math.random() * this.bounds.width,
      y: Math.random() * this.bounds.height,
      vx: (Math.random() - 0.5) * 6,
      vy: 4 + Math.random() * 5,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  _createPlanets() {
    return [
      {
        // Ringed sci-fi gas giant
        x: this.bounds.width * 0.78,
        y: this.bounds.height * 0.28,
        radius: 64,
        speed: 3.5,
        coreColor: "#1b2c5c",
        midColor: "#2d5ea8",
        rimColor: "#38f3ff",
        glowColor: "rgba(56, 243, 255, 0.22)",
        hasRings: true,
        ringColor: "rgba(120, 232, 255, 0.32)",
        ringTilt: -0.35,
      },
      {
        // Small warm exoplanet
        x: this.bounds.width * 0.16,
        y: this.bounds.height * 0.72,
        radius: 30,
        speed: 5.5,
        coreColor: "#3a1f36",
        midColor: "#a84c45",
        rimColor: "#ffb830",
        glowColor: "rgba(255, 184, 48, 0.18)",
        hasRings: false,
      },
      {
        // Distant icy moon
        x: this.bounds.width * 0.24,
        y: this.bounds.height * 0.18,
        radius: 15,
        speed: 7.2,
        coreColor: "#1f2e47",
        midColor: "#6e8bb5",
        rimColor: "#c8f0ff",
        glowColor: "rgba(160, 224, 255, 0.16)",
        hasRings: false,
      },
    ];
  }

  _randomShootingDelay() {
    const min = CONFIG.BACKGROUND.SHOOTING_STAR_MIN_INTERVAL;
    const max = CONFIG.BACKGROUND.SHOOTING_STAR_MAX_INTERVAL;
    return min + Math.random() * (max - min);
  }

  _spawnShootingStar() {
    const fromTop = Math.random() < 0.7;
    const x = fromTop ? Math.random() * this.bounds.width * 0.8 : -20;
    const y = fromTop ? -20 : Math.random() * this.bounds.height * 0.5;
    const angle = 0.45 + Math.random() * 0.35; // diagonal down-right
    const speed = 520 + Math.random() * 260;

    this.shootingStars.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      length: 90 + Math.random() * 65,
      life: 0.75 + Math.random() * 0.45,
      maxLife: 1.0,
    });
  }

  update(dt) {
    this.time += dt;

    // Move parallax stars downward-left gently for motion feel
    for (const s of this.stars) {
      s.y += s.speed * dt;
      s.x -= s.speed * 0.18 * dt;
      if (s.y > this.bounds.height + 4) {
        s.y = -4;
        s.x = Math.random() * this.bounds.width;
      }
      if (s.x < -4) {
        s.x = this.bounds.width + 4;
      }
    }

    // Drift nebulae
    for (const n of this.nebulae) {
      n.x += n.vx * dt;
      n.y += n.vy * dt;
      if (n.y - n.radius > this.bounds.height) {
        n.y = -n.radius;
        n.x = Math.random() * this.bounds.width;
      }
      if (n.x + n.radius < 0) n.x = this.bounds.width + n.radius;
      if (n.x - n.radius > this.bounds.width) n.x = -n.radius;
    }

    // Drift planets slowly
    for (const p of this.planets) {
      p.y += p.speed * dt;
      if (p.y - p.radius * 2 > this.bounds.height) {
        p.y = -p.radius * 2;
        p.x = p.radius + Math.random() * (this.bounds.width - p.radius * 2);
      }
    }

    // Shooting stars
    this.nextShootingStar -= dt;
    if (this.nextShootingStar <= 0) {
      this._spawnShootingStar();
      this.nextShootingStar = this._randomShootingDelay();
    }
    for (const st of this.shootingStars) {
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      st.life -= dt;
    }
    this.shootingStars = this.shootingStars.filter((st) => st.life > 0);
  }

  render(ctx) {
    const { width, height } = this.bounds;

    // 1. Deep space vertical gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, "#020512");
    bgGrad.addColorStop(0.5, "#070c22");
    bgGrad.addColorStop(1, "#0b0820");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Drifting sci-fi nebulae
    for (const n of this.nebulae) {
      const pulse = 0.85 + Math.sin(this.time * 0.6 + n.phase) * 0.15;
      const r = n.radius * pulse;
      const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r);
      grad.addColorStop(0, `rgba(${n.color}, ${n.alpha})`);
      grad.addColorStop(0.55, `rgba(${n.color}, ${n.alpha * 0.35})`);
      grad.addColorStop(1, `rgba(${n.color}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Distant twinkling parallax stars
    for (const s of this.stars) {
      const twinkle = 0.65 + 0.35 * Math.sin(this.time * s.twinkleSpeed + s.twinklePhase);
      ctx.globalAlpha = s.baseAlpha * twinkle;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 4. Planets
    for (const p of this.planets) {
      this._drawPlanet(ctx, p);
    }

    // 5. Shooting stars
    for (const st of this.shootingStars) {
      const alpha = Math.max(0, Math.min(1, st.life / 0.5));
      const mag = Math.hypot(st.vx, st.vy) || 1;
      const tx = st.x - (st.vx / mag) * st.length;
      const ty = st.y - (st.vy / mag) * st.length;

      const grad = ctx.createLinearGradient(st.x, st.y, tx, ty);
      grad.addColorStop(0, `rgba(220, 250, 255, ${alpha})`);
      grad.addColorStop(0.35, `rgba(56, 243, 255, ${alpha * 0.65})`);
      grad.addColorStop(1, "rgba(56, 243, 255, 0)");

      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawPlanet(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);

    // Outer atmospheric glow
    const glow = ctx.createRadialGradient(0, 0, p.radius * 0.7, 0, 0, p.radius * 1.65);
    glow.addColorStop(0, p.glowColor);
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius * 1.65, 0, Math.PI * 2);
    ctx.fill();

    // Back half of ring
    if (p.hasRings) {
      ctx.save();
      ctx.rotate(p.ringTilt);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.radius * 1.85, p.radius * 0.42, 0, Math.PI, Math.PI * 2);
      ctx.strokeStyle = p.ringColor;
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.restore();
    }

    // Planet sphere with sci-fi rim lighting
    const bodyGrad = ctx.createRadialGradient(
      -p.radius * 0.35,
      -p.radius * 0.35,
      p.radius * 0.15,
      0,
      0,
      p.radius
    );
    bodyGrad.addColorStop(0, p.rimColor);
    bodyGrad.addColorStop(0.32, p.midColor);
    bodyGrad.addColorStop(1, p.coreColor);

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
    ctx.fill();

    // Subtle atmospheric bands clipped to the sphere
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
    ctx.fillRect(-p.radius, -p.radius * 0.32, p.radius * 2, p.radius * 0.16);
    ctx.fillRect(-p.radius, p.radius * 0.12, p.radius * 2, p.radius * 0.12);
    ctx.restore();

    // Front half of ring
    if (p.hasRings) {
      ctx.save();
      ctx.rotate(p.ringTilt);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.radius * 1.85, p.radius * 0.42, 0, 0, Math.PI);
      ctx.strokeStyle = p.ringColor;
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }
}
