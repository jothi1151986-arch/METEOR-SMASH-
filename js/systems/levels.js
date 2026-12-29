/**
 * Playable levels with distinct meteor challenges and unlock objectives (Phase 13).
 */
export const LEVELS = [
  {
    id: 1,
    name: "ASTEROID BELT",
    meteorTypes: ["rock"],
    baseCount: 4,
    speedMult: 0.95,
    objectiveCount: 8,
    accent: "#8ea0c8",
  },
  {
    id: 2,
    name: "CRYO DRIFT",
    meteorTypes: ["rock", "ice"],
    baseCount: 5,
    speedMult: 1.08,
    objectiveCount: 12,
    accent: "#38f3ff",
  },
  {
    id: 3,
    name: "EMBER CORE",
    meteorTypes: ["rock", "lava"],
    baseCount: 6,
    speedMult: 1.2,
    objectiveCount: 16,
    accent: "#ffb830",
  },
  {
    id: 4,
    name: "CRYSTAL NEBULA",
    meteorTypes: ["ice", "lava", "crystal"],
    baseCount: 7,
    speedMult: 1.32,
    objectiveCount: 20,
    accent: "#d37bff",
  },
  {
    id: 5,
    name: "METEOR STORM",
    meteorTypes: ["rock", "ice", "lava", "crystal"],
    baseCount: 8,
    speedMult: 1.48,
    objectiveCount: 25,
    accent: "#ff3b7f",
  },
];

export function getLevel(levelId) {
  return LEVELS.find((lvl) => lvl.id === levelId) || LEVELS[0];
}
