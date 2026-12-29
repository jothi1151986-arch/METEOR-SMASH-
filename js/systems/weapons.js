/**
 * Futuristic weapon catalog with unlock thresholds and shooting patterns (Phase 11).
 */
export const WEAPONS = [
  {
    id: "pulse",
    key: "1",
    name: "PULSE",
    unlockScore: 0,
    cooldown: 0.17,
    color: "#38f3ff",
    glow: "#38f3ff",
    length: 22,
    radius: 4,
    width: 5,
    speed: 640,
    shots: [{ angleOffset: 0, sideOffset: 0 }],
  },
  {
    id: "twin",
    key: "2",
    name: "TWIN",
    unlockScore: 200,
    cooldown: 0.19,
    color: "#ffb830",
    glow: "#ff9900",
    length: 20,
    radius: 4,
    width: 4.5,
    speed: 660,
    shots: [
      { angleOffset: 0, sideOffset: -7 },
      { angleOffset: 0, sideOffset: 7 },
    ],
  },
  {
    id: "spread",
    key: "3",
    name: "TRI-SPREAD",
    unlockScore: 500,
    cooldown: 0.25,
    color: "#d37bff",
    glow: "#b84dff",
    length: 18,
    radius: 4,
    width: 4.5,
    speed: 600,
    shots: [
      { angleOffset: -0.2, sideOffset: 0 },
      { angleOffset: 0, sideOffset: 0 },
      { angleOffset: 0.2, sideOffset: 0 },
    ],
  },
  {
    id: "nova",
    key: "4",
    name: "NOVA",
    unlockScore: 1000,
    cooldown: 0.34,
    color: "#ff3b7f",
    glow: "#ff3b7f",
    length: 34,
    radius: 9,
    width: 9,
    speed: 720,
    shots: [{ angleOffset: 0, sideOffset: 0 }],
  },
];

export function isWeaponUnlocked(weapon, bestRunScore) {
  return bestRunScore >= weapon.unlockScore;
}
