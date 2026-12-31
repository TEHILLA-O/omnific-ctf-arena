const NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 ]{0,22}[A-Za-z0-9]$|^[A-Za-z0-9]{2}$/;

const BLOCKED_NAME_PARTS = [
  "admin",
  "root",
  "system",
  "fuck",
  "shit",
  "bitch",
  "cunt",
  "nazi",
];

export function validatePlayerName(name) {
  const trimmed = String(name ?? "").trim().replace(/\s+/g, " ");
  if (trimmed.length < 2 || trimmed.length > 24) {
    return { ok: false, error: "Use a name between 2 and 24 characters." };
  }
  if (!NAME_PATTERN.test(trimmed)) {
    return { ok: false, error: "Use letters, numbers, and spaces only." };
  }
  const compact = trimmed.toLowerCase().replace(/\s+/g, "");
  if (BLOCKED_NAME_PARTS.some((part) => compact.includes(part))) {
    return { ok: false, error: "Choose a different display name." };
  }
  return { ok: true, name: trimmed };
}

export function publicPlayer(player) {
  if (!player) {
    return null;
  }
  const solved = Object.entries(player.solved).map(([challengeId, record]) => ({
    challengeId,
    points: record.points,
    solvedAt: record.solvedAt,
  }));
  const score =
    solved.reduce((sum, item) => sum + item.points, 0) +
    (player.report?.points ?? 0) +
    (player.drill?.points ?? 0);
  return {
    id: player.id,
    name: player.name,
    score,
    solvedCount: solved.length,
    solved,
    reportFiled: Boolean(player.report?.filed),
    drillFiled: Boolean(player.drill?.filed),
  };
}
