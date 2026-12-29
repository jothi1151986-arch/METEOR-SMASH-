/**
 * Manages DOM HUD updates and overlay screen visibility.
 */
export class HudSystem {
  constructor() {
    this.hud = document.getElementById("hud");
    this.powerupHud = document.getElementById("powerup-hud");
    this.weaponBar = document.getElementById("weapon-bar");
    this.fireBtn = document.getElementById("fire-btn");
    this.scoreEl = document.getElementById("hud-score");
    this.waveEl = document.getElementById("hud-wave");
    this.healthFillEl = document.getElementById("hud-health-fill");
    this.healthTextEl = document.getElementById("hud-health-text");
    this.bestEl = document.getElementById("hud-best");

    this.menuScreen = document.getElementById("menu-screen");
    this.levelsScreen = document.getElementById("levels-screen");
    this.instructionsScreen = document.getElementById("instructions-screen");
    this.settingsScreen = document.getElementById("settings-screen");
    this.pauseScreen = document.getElementById("pause-screen");
    this.victoryScreen = document.getElementById("victory-screen");
    this.gameoverScreen = document.getElementById("gameover-screen");

    this.finalScoreEl = document.getElementById("final-score");
    this.finalBestEl = document.getElementById("final-best");
    this.finalWaveEl = document.getElementById("final-wave");
    this.finalKillsEl = document.getElementById("final-kills");

    this.victoryScoreEl = document.getElementById("victory-score");
    this.victoryBestEl = document.getElementById("victory-best");
    this.victoryKillsEl = document.getElementById("victory-kills");
    this._lastScore = 0;
    this._lastStatsKey = "";
  }

  update({ score, wave, health, maxHealth, highScore }) {
    const key = `${score}|${wave}|${health}|${maxHealth}|${highScore}`;
    if (key === this._lastStatsKey) return;
    this._lastStatsKey = key;

    if (score > this._lastScore && this.scoreEl) {
      this.scoreEl.classList.remove("score-pop");
      void this.scoreEl.offsetWidth;
      this.scoreEl.classList.add("score-pop");
      setTimeout(() => this.scoreEl.classList.remove("score-pop"), 160);
    }
    this._lastScore = score;

    this.scoreEl.textContent = String(score);
    this.waveEl.textContent = String(wave);
    this.bestEl.textContent = String(highScore);

    const pct = Math.max(0, Math.min(100, Math.round((health / (maxHealth || 100)) * 100)));
    if (this.healthTextEl) this.healthTextEl.textContent = `${pct}%`;
    if (this.healthFillEl) {
      this.healthFillEl.style.width = `${pct}%`;
      this.healthFillEl.classList.toggle("medium", pct <= 60 && pct > 30);
      this.healthFillEl.classList.toggle("low", pct <= 30);
    }
  }

  setState(state, stats = null) {
    const isMenuLike = ["menu", "levels", "instructions", "settings"].includes(state);
    this.menuScreen.classList.toggle("hidden", state !== "menu");
    this.levelsScreen?.classList.toggle("hidden", state !== "levels");
    this.instructionsScreen?.classList.toggle("hidden", state !== "instructions");
    this.settingsScreen?.classList.toggle("hidden", state !== "settings");
    this.pauseScreen.classList.toggle("hidden", state !== "paused");
    this.victoryScreen?.classList.toggle("hidden", state !== "victory");
    this.gameoverScreen.classList.toggle("hidden", state !== "gameover");
    this.hud.classList.toggle("hidden", isMenuLike);
    this.powerupHud?.classList.toggle("hidden", state !== "playing");
    this.weaponBar?.classList.toggle("hidden", state !== "playing");
    this.fireBtn?.classList.toggle("hidden", state !== "playing");

    if (state === "gameover" && stats) {
      this.finalScoreEl.textContent = String(stats.score);
      this.finalBestEl.textContent = String(stats.highScore);
      this.finalWaveEl.textContent = String(stats.wave);
      if (this.finalKillsEl) this.finalKillsEl.textContent = String(stats.destroyed || 0);
    } else if (state === "victory" && stats) {
      if (this.victoryScoreEl) this.victoryScoreEl.textContent = String(stats.score);
      if (this.victoryBestEl) this.victoryBestEl.textContent = String(stats.highScore);
      if (this.victoryKillsEl) this.victoryKillsEl.textContent = String(stats.destroyed || 0);
    }
  }
}
