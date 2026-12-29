import { Game } from "./game.js";

function initGame() {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) {
    console.error("METEOR SMASH: #game-canvas not found.");
    return;
  }

  const game = new Game(canvas);
  game.run();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initGame);
} else {
  initGame();
}
