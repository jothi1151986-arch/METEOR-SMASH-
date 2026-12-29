import { CONFIG } from "../config.js";
import { Meteor, METEOR_TYPE_KEYS } from "../entities/meteor.js";
import { getDifficultyProfile, pickSpawnPattern } from "./difficulty.js";

/**
 * Spawns a single meteor entering from a random screen edge
 * aimed roughly toward the center of the playfield.
 */
export function spawnEdgeMeteor(wave, bounds, forcedSize = null, levelConfig = null) {
  const sizes = wave >= 3 ? ["large", "medium", "small"] : ["large", "medium"];
  const size = forcedSize || sizes[Math.floor(Math.random() * sizes.length)];
  const spec = CONFIG.METEOR.SIZES[size] || CONFIG.METEOR.SIZES.large;
  const pool = levelConfig?.meteorTypes?.length ? levelConfig.meteorTypes : METEOR_TYPE_KEYS;
  const type = pool[Math.floor(Math.random() * pool.length)];

  const edge = Math.floor(Math.random() * 4); // 0: top, 1: right, 2: bottom, 3: left
  const margin = spec.radius + 6;
  let x = 0;
  let y = 0;

  if (edge === 0) {
    x = Math.random() * bounds.width;
    y = -margin;
  } else if (edge === 1) {
    x = bounds.width + margin;
    y = Math.random() * bounds.height;
  } else if (edge === 2) {
    x = Math.random() * bounds.width;
    y = bounds.height + margin;
  } else {
    x = -margin;
    y = Math.random() * bounds.height;
  }

  // Aim roughly toward the interior with random angular spread
  const targetX = bounds.width * (0.25 + Math.random() * 0.5);
  const targetY = bounds.height * (0.25 + Math.random() * 0.5);
  const baseAngle = Math.atan2(targetY - y, targetX - x);
  const angle = baseAngle + (Math.random() - 0.5) * 0.45;
  const levelSpeed = levelConfig?.speedMult ?? 1;
  const waveSpeedBoost = (1 + Math.min(0.6, (wave - 1) * 0.05)) * levelSpeed;
  const speed = (spec.speedMin + Math.random() * (spec.speedMax - spec.speedMin)) * waveSpeedBoost;

  return new Meteor(x, y, size, type, {
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
  });
}

/**
 * Spawns a challenging meteor pattern (standard, pincer, or cluster)
 * scaled by the current level and wave difficulty profile.
 */
export function spawnPattern(wave, bounds, levelConfig = null) {
  const profile = getDifficultyProfile(levelConfig?.id || 1, wave);
  const pattern = pickSpawnPattern(profile);
  const meteors = [];

  if (pattern === "pincer") {
    const left = spawnEdgeMeteor(wave, bounds, "medium", levelConfig);
    left.x = -left.radius - 6;
    left.vx = Math.abs(left.vx) * 1.1;

    const right = spawnEdgeMeteor(wave, bounds, "medium", levelConfig);
    right.x = bounds.width + right.radius + 6;
    right.y = left.y;
    right.vx = -Math.abs(right.vx) * 1.1;
    meteors.push(left, right);
  } else if (pattern === "cluster") {
    const anchor = spawnEdgeMeteor(wave, bounds, "medium", levelConfig);
    meteors.push(anchor);
    for (let i = 0; i < 2; i++) {
      const m = spawnEdgeMeteor(wave, bounds, "small", levelConfig);
      m.x = anchor.x + (i === 0 ? -28 : 28);
      m.y = anchor.y + (i === 0 ? -20 : 20);
      m.vx = anchor.vx * (0.95 + Math.random() * 0.2);
      m.vy = anchor.vy * (0.95 + Math.random() * 0.2);
      meteors.push(m);
    }
  } else {
    meteors.push(spawnEdgeMeteor(wave, bounds, null, levelConfig));
  }

  return meteors;
}

/**
 * Handles wave generation with meteors entering from all four directions.
 */
export function spawnWave(wave, bounds, _player = null, levelConfig = null) {
  const base = levelConfig?.baseCount ?? CONFIG.METEOR.BASE_WAVE_COUNT;
  const count = Math.min(
    CONFIG.METEOR.MAX_WAVE_COUNT,
    base + (wave - 1) * CONFIG.METEOR.COUNT_PER_WAVE
  );

  const meteors = [];
  for (let i = 0; i < count; i++) {
    meteors.push(spawnEdgeMeteor(wave, bounds, null, levelConfig));
  }
  return meteors;
}
