export const DEFENDER = {
  id: "uk-smb-defender",
  title: "Defender tracks",
  summary:
    "Practice Cyber Essentials controls, UK GDPR breach steps, and a 72 hour reporting drill for a fictional small firm.",
  drillPoints: 400,
  drillHours: 72,
  awarenessLabel: "Monday 09:00",
  firm: "North Quay Bakery",
  incident:
    "A customer club list with names and email addresses was left in a public folder. The bakery became aware on Monday at 09:00.",
};

const DRILL_CHECKS = [
  { field: "contain", needles: ["contain", "folder"] },
  { field: "risk", needles: ["risk", "customer"] },
  { field: "ico", needles: ["ico", "72"] },
  { field: "people", needles: ["tell", "customer"] },
  { field: "record", needles: ["record", "breach"] },
];

export function emptyDrill() {
  return {
    started: false,
    hoursElapsed: 0,
    filed: false,
    late: false,
    points: 0,
    filedAt: null,
  };
}

export function drillState(player) {
  return player?.drill ?? emptyDrill();
}

export function hoursLeft(player) {
  const drill = drillState(player);
  return Math.max(0, DEFENDER.drillHours - (drill.hoursElapsed ?? 0));
}

export function publicDefender(player) {
  const drill = drillState(player);
  return {
    id: DEFENDER.id,
    title: DEFENDER.title,
    summary: DEFENDER.summary,
    firm: DEFENDER.firm,
    incident: DEFENDER.incident,
    awarenessLabel: DEFENDER.awarenessLabel,
    drillPoints: DEFENDER.drillPoints,
    drillHours: DEFENDER.drillHours,
    started: Boolean(drill.started),
    hoursElapsed: drill.hoursElapsed ?? 0,
    hoursLeft: hoursLeft(player),
    filed: Boolean(drill.filed),
    late: Boolean(drill.late),
    tracks: [
      {
        id: "cyber-essentials",
        title: "Cyber Essentials",
        summary: "Map five technical controls to a fictional bakery setup.",
        challengeIds: ["ce-firewall", "ce-config", "ce-access", "ce-malware", "ce-updates"],
      },
      {
        id: "uk-gdpr",
        title: "UK GDPR breach steps",
        summary: "Work the breach steps a small firm should take after personal data is exposed.",
        challengeIds: ["gdpr-contain", "gdpr-risk", "gdpr-record", "gdpr-notify"],
      },
    ],
  };
}

export function startDrill(player) {
  if (!player.drill) {
    player.drill = emptyDrill();
  }
  if (player.drill.started) {
    return {
      ok: true,
      alreadyStarted: true,
      message: "Drill already started.",
      hoursLeft: hoursLeft(player),
    };
  }
  player.drill.started = true;
  player.drill.hoursElapsed = 0;
  return {
    ok: true,
    alreadyStarted: false,
    message: "Drill started. The fictional clock is at Monday 09:00.",
    hoursLeft: hoursLeft(player),
  };
}

export function advanceDrill(player, hours) {
  if (!player.drill?.started) {
    return { ok: false, status: 403, error: "Start the drill before moving the clock." };
  }
  if (player.drill.filed) {
    return { ok: false, status: 400, error: "The drill is already filed." };
  }
  const step = Number.parseInt(String(hours ?? ""), 10);
  if (!Number.isInteger(step) || step < 1 || step > 24) {
    return { ok: false, status: 400, error: "Move the clock by 1 to 24 hours." };
  }
  player.drill.hoursElapsed = Math.min(DEFENDER.drillHours + 24, (player.drill.hoursElapsed ?? 0) + step);
  return {
    ok: true,
    hoursElapsed: player.drill.hoursElapsed,
    hoursLeft: hoursLeft(player),
    message:
      hoursLeft(player) > 0
        ? `Clock moved. ${hoursLeft(player)} hours left.`
        : "The 72 hour window has closed.",
  };
}

export function gradeDrill(fields) {
  for (const check of DRILL_CHECKS) {
    const value = String(fields?.[check.field] ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9 ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (value.length < 4 || value.length > 240) {
      return { ok: false, error: "Fill every drill field with a short clear answer." };
    }
    if (!check.needles.every((needle) => value.includes(needle))) {
      return { ok: false, error: "The drill answers are missing a key breach step." };
    }
  }
  return { ok: true };
}

export function applyDrill(player, fields) {
  if (!player.drill?.started) {
    return { ok: false, status: 403, error: "Start the drill before filing the report." };
  }
  if (player.drill.filed) {
    return {
      ok: true,
      alreadyFiled: true,
      pointsAwarded: 0,
      message: "Drill already filed. No extra points.",
    };
  }
  const graded = gradeDrill(fields);
  if (!graded.ok) {
    return { ok: false, status: 400, error: graded.error };
  }
  const late = hoursLeft(player) <= 0;
  player.drill.filed = true;
  player.drill.late = late;
  player.drill.filedAt = new Date().toISOString();
  player.drill.points = late ? 0 : DEFENDER.drillPoints;
  return {
    ok: true,
    alreadyFiled: false,
    late,
    pointsAwarded: player.drill.points,
    message: late
      ? "Drill filed after the 72 hour window. No points awarded."
      : "Drill accepted inside the 72 hour window.",
  };
}
