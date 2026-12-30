const NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 ]{0,22}[A-Za-z0-9]$|^[A-Za-z0-9]{2}$/;

export function validatePlayerName(name) {
  const trimmed = String(name ?? "").trim().replace(/\s+/g, " ");
  if (trimmed.length < 2 || trimmed.length > 24) {
    return { ok: false, error: "Use a name between 2 and 24 characters." };
  }
  if (!NAME_PATTERN.test(trimmed)) {
    return { ok: false, error: "Use letters, numbers, and spaces only." };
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
  const score = solved.reduce((sum, item) => sum + item.points, 0);
  return {
    id: player.id,
    name: player.name,
    score,
    solvedCount: solved.length,
    solved,
  };
}
