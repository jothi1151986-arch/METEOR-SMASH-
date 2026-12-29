/**
 * Balanced difficulty scaling and meteor spawn patterns (Phase 14).
 */
export function getDifficultyProfile(levelId = 1, wave = 1) {
  const lvl = Math.max(1, levelId);
  const wv = Math.max(1, wave);

  const speedMult = Math.min(2.0, 1 + (lvl - 1) * 0.14 + (wv - 1) * 0.04);
  const spawnInterval = Math.max(2.1, 6.2 - (lvl - 1) * 0.65 - (wv - 1) * 0.2);
  const maxActiveMeteors = Math.min(18, 8 + lvl * 2 + Math.floor(wv / 2));

  const patterns = ["standard"];
  if (lvl >= 2) patterns.push("pincer");
  if (lvl >= 3) patterns.push("cluster");

  return {
    level: lvl,
    wave: wv,
    speedMult: Number(speedMult.toFixed(2)),
    spawnInterval: Number(spawnInterval.toFixed(2)),
    maxActiveMeteors,
    patterns,
  };
}

export function pickSpawnPattern(profile) {
  const list = profile?.patterns || ["standard"];
  return list[Math.floor(Math.random() * list.length)];
}
