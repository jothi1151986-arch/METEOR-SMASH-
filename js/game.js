import { CONFIG } from "./config.js";
import { AudioSystem } from "./audio.js";
import { InputHandler } from "./input.js";
import { Player } from "./entities/player.js";
import { Meteor } from "./entities/meteor.js";
import { Bullet } from "./entities/bullet.js";
import { Particle } from "./entities/particle.js";
import { Explosion } from "./entities/explosion.js";
import { FloatingText } from "./entities/floatingText.js";
import { PowerUp, POWERUP_TYPES } from "./entities/powerup.js";
import { circlesCollide } from "./systems/collision.js";
import { spawnWave, spawnPattern } from "./systems/spawner.js";
import { getDifficultyProfile } from "./systems/difficulty.js";
import { HudSystem } from "./systems/hud.js";
import { BackgroundSystem } from "./systems/background.js";
import { WEAPONS, isWeaponUnlocked } from "./systems/weapons.js";
import { LEVELS, getLevel } from "./systems/levels.js";

/**
 * Core Game controller for METEOR SMASH.
 * Manages state transitions, the requestAnimationFrame loop, entities, and rendering.
 */
export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.bounds = { width: CONFIG.CANVAS.WIDTH, height: CONFIG.CANVAS.HEIGHT };
    this.canvas.width = this.bounds.width;
    this.canvas.height = this.bounds.height;

    this.audio = new AudioSystem();
    this.input = new InputHandler();
    this.hud = new HudSystem();
    this.background = new BackgroundSystem(this.bounds);

    this.state = "menu"; // "menu" | "playing" | "paused" | "gameover"
    this.score = 0;
    this.wave = 1;
    this.meteorsDestroyedInLevel = 0;
    this.totalMeteorsDestroyed = 0;
    this.nextBossAt = 10;
    this.maxHealth = CONFIG.PLAYER.MAX_HEALTH;
    this.health = this.maxHealth;
    this.highScore = this._loadHighScore();
    this.weaponIndex = 0;
    this.unlockedWeaponIds = new Set(["pulse"]);
    this.levelId = 1;
    this.maxUnlockedLevel = this._loadUnlockedLevel();
    this.meteorsDestroyedInLevel = 0;

    this.player = new Player(this.bounds.width / 2, this.bounds.height / 2);
    this.meteors = [];
    this.bullets = [];
    this.particles = [];
    this.explosions = [];
    this.floatingTexts = [];
    this.powerups = [];
    this.activePowerUps = { shield: 0, overdrive: 0, triple: 0 };
    this._lastPowerUpRender = "";
    this.patternSpawnTimer = 5;
    this.shakeTime = 0;
    this.shakeIntensity = 0;

    this._lastTime = 0;
    this._rafId = null;

    this.input.onPauseToggle = () => {
      if (this.state === "playing") this.setState("paused");
      else if (this.state === "paused") this.setState("playing");
    };
    this.input.onWeaponSelect = (idx) => this.selectWeapon(idx);

    this._bindUI();
    this._renderWeaponBar();
    this._renderLevelSelect();
    this.hud.update(this._stats());
    this.hud.setState("menu");
  }

  get currentWeapon() {
    return WEAPONS[this.weaponIndex] || WEAPONS[0];
  }

  selectWeapon(idx) {
    const weapon = WEAPONS[idx];
    if (!weapon) return;
    if (!isWeaponUnlocked(weapon, Math.max(this.score, this.highScore))) return;
    this.weaponIndex = idx;
    this._renderWeaponBar();
  }

  _checkWeaponUnlocks() {
    const best = Math.max(this.score, this.highScore);
    let changed = false;
    for (const w of WEAPONS) {
      if (!this.unlockedWeaponIds.has(w.id) && isWeaponUnlocked(w, best)) {
        this.unlockedWeaponIds.add(w.id);
        this.floatingTexts.push(
          new FloatingText(this.bounds.width / 2, 110, `UNLOCKED: ${w.name}!`, w.color)
        );
        changed = true;
      }
    }
    if (changed) this._renderWeaponBar();
  }

  _renderWeaponBar() {
    const bar = document.getElementById("weapon-bar");
    if (!bar) return;
    const best = Math.max(this.score, this.highScore);
    bar.innerHTML = "";

    WEAPONS.forEach((w, idx) => {
      const unlocked = isWeaponUnlocked(w, best);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `weapon-btn${idx === this.weaponIndex ? " active" : ""}${unlocked ? "" : " locked"}`;
      btn.style.setProperty("--weapon-color", w.color);
      btn.disabled = !unlocked;
      btn.textContent = unlocked ? `[${w.key}] ${w.name}` : `[${w.key}] ${w.unlockScore}+`;
      btn.addEventListener("click", () => this.selectWeapon(idx));
      bar.appendChild(btn);
    });
  }

  _applyPowerUp(pu) {
    const spec = pu.spec;
    this.audio.powerup(pu.type);
    if (pu.type === "repair") {
      this.health = Math.min(this.maxHealth, this.health + 30);
      this.hud.update(this._stats());
    } else {
      this.activePowerUps[pu.type] = spec.duration;
      if (pu.type === "shield") {
        this.player.invulnerableTimer = Math.max(this.player.invulnerableTimer, spec.duration);
      }
    }
    this.floatingTexts.push(new FloatingText(pu.x, pu.y, spec.label, spec.color));
    this._renderPowerUpHud();
  }

  _updatePowerUpTimers(dt) {
    let anyActive = false;
    for (const key of Object.keys(this.activePowerUps)) {
      if (this.activePowerUps[key] > 0) {
        this.activePowerUps[key] = Math.max(0, this.activePowerUps[key] - dt);
        anyActive = true;
      }
    }
    if (anyActive || this._lastPowerUpRender !== "") {
      this._renderPowerUpHud();
    }
  }

  _renderPowerUpHud() {
    const container = document.getElementById("powerup-hud");
    if (!container) return;
    const parts = [];
    for (const [key, timeLeft] of Object.entries(this.activePowerUps)) {
      if (timeLeft > 0) parts.push(`${key}:${timeLeft.toFixed(1)}`);
    }
    const renderKey = parts.join("|");
    if (renderKey === this._lastPowerUpRender) return;
    this._lastPowerUpRender = renderKey;

    container.innerHTML = "";
    for (const [key, timeLeft] of Object.entries(this.activePowerUps)) {
      if (timeLeft <= 0) continue;
      const spec = POWERUP_TYPES[key];
      const chip = document.createElement("div");
      chip.className = "powerup-chip";
      chip.style.setProperty("--chip-color", spec.color);
      chip.textContent = `${spec.label} ${timeLeft.toFixed(1)}s`;
      container.appendChild(chip);
    }
  }

  _loadUnlockedLevel() {
    try {
      return Math.max(1, Math.min(LEVELS.length, Number(localStorage.getItem("meteor_smash_unlocked_level")) || 1));
    } catch {
      return 1;
    }
  }

  _saveUnlockedLevel() {
    try {
      localStorage.setItem("meteor_smash_unlocked_level", String(this.maxUnlockedLevel));
    } catch {
      // Ignore storage errors
    }
  }

  get currentLevel() {
    return getLevel(this.levelId);
  }

  selectLevel(id) {
    if (id < 1 || id > this.maxUnlockedLevel) return;
    this.levelId = id;
    this._renderLevelSelect();
  }

  _renderLevelSelect() {
    const container = document.getElementById("level-select");
    if (!container) return;
    container.innerHTML = "";
    for (const lvl of LEVELS) {
      const unlocked = lvl.id <= this.maxUnlockedLevel;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `level-btn${lvl.id === this.levelId ? " active" : ""}${unlocked ? "" : " locked"}`;
      btn.style.setProperty("--lvl-color", lvl.accent);
      btn.disabled = !unlocked;
      btn.textContent = unlocked ? `L${lvl.id}: ${lvl.name}` : `L${lvl.id}: LOCKED`;
      btn.addEventListener("click", () => this.selectLevel(lvl.id));
      container.appendChild(btn);
    }
  }

  _checkLevelObjective() {
    const lvl = this.currentLevel;
    if (this.meteorsDestroyedInLevel >= lvl.objectiveCount) {
      if (this.levelId >= LEVELS.length) {
        this.audio.waveClear();
        this.setState("victory");
        return;
      }
      const nextId = this.levelId + 1;
      if (nextId > this.maxUnlockedLevel) {
        this.maxUnlockedLevel = nextId;
        this._saveUnlockedLevel();
      }
      this.levelId = nextId;
      this.meteorsDestroyedInLevel = 0;
      const nextLvl = this.currentLevel;
      this.audio.waveClear();
      this.floatingTexts.push(
        new FloatingText(this.bounds.width / 2, 150, `LEVEL ${nextLvl.id}: ${nextLvl.name}`, nextLvl.accent)
      );
      this._renderLevelSelect();
    }
  }

  _bindUI() {
    document.getElementById("start-btn")?.addEventListener("click", () => this.start());
    document.getElementById("open-levels-btn")?.addEventListener("click", () => {
      this._renderLevelSelect();
      this.setState("levels");
    });
    document.getElementById("levels-play-btn")?.addEventListener("click", () => this.start());
    document.getElementById("levels-back-btn")?.addEventListener("click", () => this.setState("menu"));

    document.getElementById("open-instructions-btn")?.addEventListener("click", () => this.setState("instructions"));
    document.getElementById("instructions-back-btn")?.addEventListener("click", () => this.setState("menu"));

    document.getElementById("open-settings-btn")?.addEventListener("click", () => this.setState("settings"));
    document.getElementById("settings-back-btn")?.addEventListener("click", () => this.setState("menu"));

    this.shakeEnabled = true;
    document.getElementById("toggle-sound")?.addEventListener("change", (e) => {
      this.audio.setEnabled(e.target.checked);
    });
    document.getElementById("toggle-music")?.addEventListener("change", (e) => {
      this.audio.setMusicEnabled(e.target.checked);
    });
    document.getElementById("sfx-volume")?.addEventListener("input", (e) => {
      this.audio.setSfxVolume(Number(e.target.value) / 100);
    });
    document.getElementById("music-volume")?.addEventListener("input", (e) => {
      this.audio.setMusicVolume(Number(e.target.value) / 100);
    });
    document.getElementById("toggle-shake")?.addEventListener("change", (e) => {
      this.shakeEnabled = Boolean(e.target.checked);
    });

    document.getElementById("resume-btn")?.addEventListener("click", () => this.setState("playing"));
    document.getElementById("pause-restart-btn")?.addEventListener("click", () => this.start());
    document.getElementById("pause-home-btn")?.addEventListener("click", () => this.setState("menu"));
    document.getElementById("victory-restart-btn")?.addEventListener("click", () => this.start());
    document.getElementById("victory-home-btn")?.addEventListener("click", () => this.setState("menu"));
    document.getElementById("restart-btn")?.addEventListener("click", () => this.start());
    document.getElementById("gameover-home-btn")?.addEventListener("click", () => this.setState("menu"));
    this.input.bindFireButton(document.getElementById("fire-btn"));
  }

  _createStars() {
    const stars = [];
    for (let i = 0; i < CONFIG.STARS.COUNT; i++) {
      stars.push({
        x: Math.random() * this.bounds.width,
        y: Math.random() * this.bounds.height,
        size: 0.6 + Math.random() * 1.6,
        alpha: 0.25 + Math.random() * 0.65,
      });
    }
    return stars;
  }

  _loadHighScore() {
    try {
      return Number(localStorage.getItem(CONFIG.STORAGE_KEYS.HIGH_SCORE)) || 0;
    } catch {
      return 0;
    }
  }

  _saveHighScore() {
    try {
      localStorage.setItem(CONFIG.STORAGE_KEYS.HIGH_SCORE, String(this.highScore));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  _stats() {
    return {
      score: this.score,
      wave: this.wave,
      health: this.health,
      maxHealth: this.maxHealth,
      highScore: this.highScore,
      destroyed: this.totalMeteorsDestroyed || 0,
    };
  }

  setState(nextState) {
    this.state = nextState;
    this.hud.setState(nextState, this._stats());
    if (nextState === "playing") {
      this._lastTime = performance.now();
    }
  }

  start() {
    this.audio.unlock();
    this.score = 0;
    this.wave = 1;
    this.meteorsDestroyedInLevel = 0;
    this.totalMeteorsDestroyed = 0;
    this.nextBossAt = 10;
    this.maxHealth = CONFIG.PLAYER.MAX_HEALTH;
    this.health = this.maxHealth;
    this.bullets = [];
    this.particles = [];
    this.explosions = [];
    this.floatingTexts = [];
    this.powerups = [];
    this.activePowerUps = { shield: 0, overdrive: 0, triple: 0 };
    this._lastPowerUpRender = "";
    this.patternSpawnTimer = 5;
    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.player.reset(this.bounds.width / 2, this.bounds.height / 2);
    this.meteors = spawnWave(this.wave, this.bounds, this.player, this.currentLevel);
    this._checkWeaponUnlocks();
    this._renderWeaponBar();
    this._renderLevelSelect();
    this.hud.update(this._stats());
    this.setState("playing");
  }

  run() {
    if (this._rafId !== null) return;
    this._lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - this._lastTime) / 1000));
      this._lastTime = now;

      if (this.state !== "paused") {
        this.background.update(dt);
      }
      if (this.state === "playing") {
        this.update(dt);
      }
      this.render();
      this._rafId = requestAnimationFrame(loop);
    };
    this._rafId = requestAnimationFrame(loop);
  }

  update(dt) {
    this.player.update(dt, this.input, this.bounds);

    // Emit glowing ion engine trail particles while thrusting
    if (this.player.thrusting && this.particles.length < 180) {
      const cos = Math.cos(this.player.angle);
      const sin = Math.sin(this.player.angle);
      for (const offsetY of [-7, 7]) {
        const px = this.player.x - cos * 14 - sin * offsetY;
        const py = this.player.y - sin * 14 + cos * offsetY;
        const p = new Particle(px, py, Math.random() < 0.5 ? "#38f3ff" : "#ffb830", 70, 0.24);
        p.vx = -cos * (110 + Math.random() * 60) + (Math.random() - 0.5) * 35;
        p.vy = -sin * (110 + Math.random() * 60) + (Math.random() - 0.5) * 35;
        this.particles.push(p);
      }
    }

    if (this.input.fire && this.player.canFire() && this.bullets.length < CONFIG.BULLET.MAX_ACTIVE + 16) {
      const weapon = this.currentWeapon;
      const cos = Math.cos(this.player.angle);
      const sin = Math.sin(this.player.angle);
      const noseX = this.player.x + cos * 18;
      const noseY = this.player.y + sin * 18;

      const shots = [...weapon.shots];
      if (this.activePowerUps.triple > 0) {
        shots.push({ angleOffset: -0.28, sideOffset: 0 }, { angleOffset: 0.28, sideOffset: 0 });
      }
      const overdrive = this.activePowerUps.overdrive > 0;
      const shotStyle = overdrive
        ? { ...weapon, color: "#ffb830", glow: "#ff9900", width: weapon.width + 2, speed: weapon.speed * 1.15 }
        : weapon;

      for (const shot of shots) {
        const sx = noseX - sin * shot.sideOffset;
        const sy = noseY + cos * shot.sideOffset;
        this.bullets.push(new Bullet(sx, sy, this.player.angle + shot.angleOffset, shotStyle));
      }
      this._spawnExplosion(noseX, noseY, shotStyle.color, 4, 95);
      this.player.markFired();
      this.player.fireCooldown = overdrive ? weapon.cooldown * 0.55 : weapon.cooldown;
      this.audio.shoot(weapon.id);
    }

    for (const bullet of this.bullets) bullet.update(dt, this.bounds);
    this.bullets = this.bullets.filter((b) => !b.expired);

    for (const meteor of this.meteors) meteor.update(dt, this.bounds);

    for (const p of this.particles) p.update(dt);
    this.particles = this.particles.filter((p) => !p.dead);

    for (const e of this.explosions) e.update(dt);
    this.explosions = this.explosions.filter((e) => !e.dead);

    for (const ft of this.floatingTexts) ft.update(dt);
    this.floatingTexts = this.floatingTexts.filter((ft) => !ft.dead);

    for (const pu of this.powerups) pu.update(dt, this.bounds);
    this.powerups = this.powerups.filter((pu) => !pu.expired);

    this._updatePowerUpTimers(dt);

    // Balanced mid-wave pattern spawns scaled by level difficulty
    const diff = getDifficultyProfile(this.levelId, this.wave);
    this.patternSpawnTimer -= dt;
    if (this.patternSpawnTimer <= 0) {
      if (this.meteors.length < diff.maxActiveMeteors) {
        this.meteors.push(...spawnPattern(this.wave, this.bounds, this.currentLevel));
      }
      this.patternSpawnTimer = diff.spawnInterval;
    }

    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);

    this._handleCollisions();

    if (this.meteors.length === 0) {
      this.wave += 1;
      this.audio.waveClear();
      this.meteors = spawnWave(this.wave, this.bounds, this.player, this.currentLevel);
      this.hud.update(this._stats());
    }
  }

  _spawnExplosion(x, y, color, count = 14, speed = 150, ringRadius = 0) {
    if (ringRadius > 0 && this.explosions.length < 20) {
      this.explosions.push(new Explosion(x, y, ringRadius, color));
      this.shakeTime = Math.max(this.shakeTime, 0.14);
      this.shakeIntensity = Math.max(this.shakeIntensity, ringRadius >= 35 ? 6 : 3);
      for (let i = 0; i < 6 && this.particles.length < 220; i++) {
        this.particles.push(new Particle(x, y, "#ffffff", speed * 1.15, 0.28));
      }
    }
    for (let i = 0; i < count && this.particles.length < 220; i++) {
      this.particles.push(new Particle(x, y, color, speed));
    }
  }

  _handleCollisions() {
    // Bullets vs Meteors
    const newMeteors = [];
    const hitBulletIndexes = new Set();
    const hitMeteorIndexes = new Set();

    for (let bi = 0; bi < this.bullets.length; bi++) {
      for (let mi = 0; mi < this.meteors.length; mi++) {
        if (hitBulletIndexes.has(bi) || hitMeteorIndexes.has(mi)) continue;
        if (circlesCollide(this.bullets[bi], this.meteors[mi])) {
          hitBulletIndexes.add(bi);
          hitMeteorIndexes.add(mi);

          const m = this.meteors[mi];
          m.hp -= 1;
          if (m.hp > 0) {
            this._spawnExplosion(m.x, m.y, "#ffb830", 6, 120);
            this.audio.explosion("small");
            continue;
          }

          const bonus = m.isBoss ? 300 : 0;
          this.score += m.score + bonus;
          if (this.score > this.highScore) {
            this.highScore = this.score;
            this._saveHighScore();
          }
          this._checkWeaponUnlocks();
          this.meteorsDestroyedInLevel += 1;
          this.totalMeteorsDestroyed = (this.totalMeteorsDestroyed || 0) + 1;
          this.nextBossAt = this.nextBossAt || 10;
          this._checkLevelObjective();

          if (m.isBoss) {
            this.health = Math.min(this.maxHealth, this.health + 20);
            this.powerups.push(new PowerUp(m.x, m.y));
            this.floatingTexts.push(new FloatingText(m.x, m.y, `TITAN DEFEATED! +${m.score + bonus}`, "#ffb830"));
          } else {
            this.floatingTexts.push(new FloatingText(m.x, m.y, `+${m.score}`, m.style?.particleColor || "#ffb830"));
            if (Math.random() < 0.22) {
              this.powerups.push(new PowerUp(m.x, m.y));
            }
          }

          // Trigger Special Titan Challenge every 10 meteors destroyed
          if (this.totalMeteorsDestroyed >= this.nextBossAt) {
            this.nextBossAt += 10;
            const boss = new Meteor(this.bounds.width * (0.2 + Math.random() * 0.6), -64, "boss", "lava", {
              vx: (Math.random() - 0.5) * 40,
              vy: 42,
            });
            this.meteors.push(boss);
            this.floatingTexts.push(new FloatingText(this.bounds.width / 2, 130, "SPECIAL CHALLENGE: TITAN!", "#ff3b7f"));
          }
          this.audio.explosion(m.isBoss ? "boss" : m.size);
          this._spawnExplosion(
            m.x,
            m.y,
            m.style?.particleColor || "#ffb830",
            m.size === "large" ? 18 : m.size === "medium" ? 14 : 10,
            m.size === "large" ? 190 : 155,
            m.radius
          );

          if (m.nextSize) {
            for (let k = 0; k < m.splitCount; k++) {
              newMeteors.push(new Meteor(m.x, m.y, m.nextSize, m.type));
            }
          }
        }
      }
    }

    if (hitBulletIndexes.size > 0) {
      this.bullets = this.bullets.filter((_, idx) => !hitBulletIndexes.has(idx));
      this.meteors = this.meteors.filter((_, idx) => !hitMeteorIndexes.has(idx));
      this.meteors.push(...newMeteors);
      this.hud.update(this._stats());
    }

    // Player vs Power-Ups
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const pu = this.powerups[i];
      if (circlesCollide(this.player, pu)) {
        this._applyPowerUp(pu);
        this.powerups.splice(i, 1);
      }
    }

    // Player vs Meteors
    if (!this.player.isInvulnerable() && this.activePowerUps.shield <= 0) {
      for (const m of this.meteors) {
        if (circlesCollide(this.player, m)) {
          const damage = CONFIG.METEOR_DAMAGE[m.size] ?? 20;
          this.health = Math.max(0, this.health - damage);
          this.audio.playerHit();
          this._spawnExplosion(this.player.x, this.player.y, "#ff3b7f", 22, 200, 32);
          this.floatingTexts.push(new FloatingText(this.player.x, this.player.y - 24, `-${damage} HP`, "#ff3b7f"));
          this.hud.update(this._stats());

          if (this.health <= 0) {
            this.setState("gameover");
          } else {
            this.player.invulnerableTimer = CONFIG.PLAYER.INVULNERABLE_TIME;
          }
          break;
        }
      }
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shakeTime > 0 && this.shakeEnabled !== false) {
      const dx = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      const dy = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      ctx.translate(dx, dy);
    }

    this.background.render(ctx);

    for (const m of this.meteors) m.draw(ctx);
    for (const pu of this.powerups) pu.draw(ctx);
    for (const b of this.bullets) b.draw(ctx);
    for (const e of this.explosions) e.draw(ctx);
    for (const p of this.particles) p.draw(ctx);
    for (const ft of this.floatingTexts) ft.draw(ctx);

    if (this.state !== "menu" && this.state !== "gameover" && this.state !== "victory") {
      this.player.draw(ctx);
    }
    ctx.restore();
  }
}
