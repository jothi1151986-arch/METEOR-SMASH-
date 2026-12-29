/**
 * Manages DOM HUD updates and overlay screen visibility.
 */
export class HudSystem {
  constructor() {
    this.hud = document.getElementById("hud");
    this.fireBtn = document.getElementById("fire-btn");
    this.scoreEl = document.getElementById("hud-score");
    this.waveEl = document.getElementById("hud-wave");
    this.livesEl = document.getElementById("hud-lives");
    this.bestEl = document.getElementById("hud-best");

    this.menuScreen = document.getElementById("menu-screen");
    this.pauseScreen = document.getElementById("pause-screen");
    this.gameoverScreen = document.getElementById("gameover-screen");

    this.finalScoreEl = document.getElementById("final-score");
    this.finalBestEl = document.getElementById("final-best");
    this.finalWaveEl = document.getElementById("final-wave");
    this._lastScore = 0;
  }

  update({ score, wave, lives, highScore }) {
    if (score > this._lastScore && this.scoreEl) {
      this.scoreEl.classList.remove("score-pop");
      void this.scoreEl.offsetWidth;
      this.scoreEl.classList.add("score-pop");
      setTimeout(() => this.scoreEl.classList.remove("score-pop"), 160);
    }
    this._lastScore = score;

    this.scoreEl.textContent = String(score);
    this.waveEl.textContent = String(wave);
    this.livesEl.textContent = String(Math.max(0, lives));
    this.bestEl.textContent = String(highScore);
  }

  setState(state, stats = null) {
    this.menuScreen.classList.toggle("hidden", state !== "menu");
    this.pauseScreen.classList.toggle("hidden", state !== "paused");
    this.gameoverScreen.classList.toggle("hidden", state !== "gameover");
    this.hud.classList.toggle("hidden", state === "menu");
    this.fireBtn?.classList.toggle("hidden", state !== "playing");

    if (state === "gameover" && stats) {
      this.finalScoreEl.textContent = String(stats.score);
      this.finalBestEl.textContent = String(stats.highScore);
      this.finalWaveEl.textContent = String(stats.wave);
    }
  }
}
