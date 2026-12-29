import { CONFIG } from "../config.js";
import { Meteor } from "../entities/meteor.js";

/**
 * Handles wave generation and safe meteor placement away from the player.
 */
export function spawnWave(wave, bounds, player) {
  const count = Math.min(
    CONFIG.METEOR.MAX_WAVE_COUNT,
    CONFIG.METEOR.BASE_WAVE_COUNT + (wave - 1) * CONFIG.METEOR.COUNT_PER_WAVE
  );

  const meteors = [];
  for (let i = 0; i < count; i++) {
    let x = 0;
    let y = 0;
    let attempts = 0;

    do {
      x = Math.random() * bounds.width;
      y = Math.random() * bounds.height;
      attempts++;
    } while (
      attempts < 30 &&
      Math.hypot(x - player.x, y - player.y) < CONFIG.METEOR.SAFE_SPAWN_DISTANCE
    );

    meteors.push(new Meteor(x, y, "large"));
  }

  return meteors;
}
