import { Game } from "./game.js";

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) {
    console.error("METEOR SMASH: #game-canvas not found.");
    return;
  }

  const game = new Game(canvas);
  game.run();
});
