import assert from "node:assert/strict";

const noop = () => {};
const grad = { addColorStop: noop };
const ctx = {
  fillStyle: "",
  strokeStyle: "",
  lineWidth: 1,
  lineCap: "",
  font: "",
  textAlign: "",
  textBaseline: "",
  globalAlpha: 1,
  shadowColor: "",
  shadowBlur: 0,
  createLinearGradient: () => grad,
  createRadialGradient: () => grad,
  fillRect: noop,
  strokeRect: noop,
  beginPath: noop,
  moveTo: noop,
  lineTo: noop,
  closePath: noop,
  rect: noop,
  arc: noop,
  ellipse: noop,
  fill: noop,
  stroke: noop,
  fillText: noop,
  save: noop,
  restore: noop,
  translate: noop,
  rotate: noop,
  scale: noop,
  clip: noop,
  setLineDash: noop,
};

const makeEl = () => ({
  textContent: "",
  innerHTML: "",
  disabled: false,
  offsetWidth: 0,
  style: { setProperty: noop },
  classList: { toggle: noop, add: noop, remove: noop },
  addEventListener: noop,
  appendChild: noop,
});

const els = new Map();
globalThis.document = {
  getElementById: (id) => {
    if (!els.has(id)) els.set(id, makeEl());
    return els.get(id);
  },
  createElement: () => makeEl(),
};
globalThis.window = { addEventListener: noop, removeEventListener: noop };
globalThis.localStorage = { getItem: () => null, setItem: noop };
globalThis.requestAnimationFrame = noop;

const { Game } = await import("../js/game.js");
const { LEVELS } = await import("../js/systems/levels.js");
const { Bullet } = await import("../js/entities/bullet.js");

const canvas = { width: 960, height: 640, getContext: () => ctx };
const game = new Game(canvas);

for (const lvl of LEVELS) {
  game.maxUnlockedLevel = Math.max(game.maxUnlockedLevel, lvl.id);
  game.selectLevel(lvl.id);
  game.start();
  assert.equal(game.state, "playing");
  assert.equal(game.levelId, lvl.id);
  assert.ok(game.meteors.length >= lvl.baseCount);

  for (let f = 0; f < 60; f++) {
    game.input.keys.add("KeyW");
    game.input.keys.add("Space");
    game.update(1 / 60);
    game.render();
  }
  game.input.keys.clear();

  while (game.levelId === lvl.id && game.state === "playing") {
    const target = game.meteors[0];
    if (!target) break;
    target.hp = 1;
    game.bullets.push(new Bullet(target.x, target.y, 0));
    game.update(1 / 60);
  }
}

assert.equal(game.state, "victory", "Clearing Level 5 should reach victory state");
game.render();

game.start();
game.setState("paused");
assert.equal(game.state, "paused");
game.setState("gameover");
assert.equal(game.state, "gameover");
game.render();

console.log("E2E 5-level test passed:", {
  levelsTested: LEVELS.length,
  highScore: game.highScore,
});
