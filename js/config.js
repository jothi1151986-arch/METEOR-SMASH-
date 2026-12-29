/**
 * Centralized game configuration for METEOR SMASH.
 * Extend this file as new phases add power-ups, bosses, weapons, and themes.
 */
export const CONFIG = {
  CANVAS: {
    WIDTH: 960,
    HEIGHT: 640,
  },

  PLAYER: {
    RADIUS: 15,
    ROTATION_SPEED: 4.4, // rad/sec
    THRUST: 310,         // px/sec^2
    FRICTION: 0.992,     // velocity damping per 60Hz frame
    MAX_SPEED: 420,
    FIRE_COOLDOWN: 0.18, // seconds
    INVULNERABLE_TIME: 1.4,
    STARTING_LIVES: 3,
    MAX_HEALTH: 100,
  },

  METEOR_DAMAGE: {
    large: 35,
    medium: 22,
    small: 12,
  },

  BULLET: {
    RADIUS: 3,
    SPEED: 620,
    LIFETIME: 1.05, // seconds
    MAX_ACTIVE: 12,
  },

  METEOR: {
    SIZES: {
      large:  { radius: 42, speedMin: 55,  speedMax: 95,  score: 20,  nextSize: "medium", splitCount: 2 },
      medium: { radius: 24, speedMin: 85,  speedMax: 145, score: 50,  nextSize: "small",  splitCount: 2 },
      small:  { radius: 13, speedMin: 125, speedMax: 210, score: 100, nextSize: null,     splitCount: 0 },
      boss:   { radius: 58, speedMin: 36,  speedMax: 52,  score: 300, nextSize: "medium", splitCount: 3, hp: 6 },
    },
    SAFE_SPAWN_DISTANCE: 140,
    BASE_WAVE_COUNT: 4,
    COUNT_PER_WAVE: 1,
    MAX_WAVE_COUNT: 14,
  },

  STARS: {
    COUNT: 140,
  },

  BACKGROUND: {
    NEBULA_COUNT: 4,
    SHOOTING_STAR_MIN_INTERVAL: 2.8,
    SHOOTING_STAR_MAX_INTERVAL: 7.5,
  },

  STORAGE_KEYS: {
    HIGH_SCORE: "meteor_smash_high_score",
  },

  // Feature flags prepared for Phases 2-20
  FEATURES: {
    SOUND_ENABLED: true,
    SCREEN_WRAP: true,
    POWERUPS_ENABLED: false,
    COMBO_ENABLED: false,
    BOSS_ENABLED: false,
  },
};
