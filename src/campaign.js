export const CAMPAIGN = {
  id: "harbour-lane-breach",
  title: "Harbour Lane Cycles breach",
  company: "Harbour Lane Cycles",
  summary:
    "Investigate a fictional bike shop breach from the first phishing email through cleanup, then rebuild the timeline and file an end report.",
  stageIds: [
    "campaign-mail",
    "campaign-login",
    "campaign-mailbox",
    "campaign-invoice",
    "campaign-export",
    "campaign-cleanup",
    "campaign-timeline",
  ],
  timeline: [
    { id: "mail", label: "Phishing email arrives" },
    { id: "login", label: "Staff enter a password on a lookalike page" },
    { id: "mailbox", label: "A hidden mail rule copies invoices" },
    { id: "invoice", label: "Supplier payment is diverted" },
    { id: "export", label: "Customer orders are exported" },
    { id: "cleanup", label: "Leftover access is found and closed" },
  ],
  reportPoints: 300,
};

const REPORT_CHECKS = [
  { field: "company", needles: ["harbour lane cycles"] },
  { field: "entry", needles: ["phish", "email"] },
  { field: "access", needles: ["lookalike", "password"] },
  { field: "data", needles: ["customer", "order"] },
  { field: "cleanup", needles: ["rule", "password", "access"] },
];

export function isCampaignStage(challengeId) {
  return CAMPAIGN.stageIds.includes(challengeId);
}

export function previousStageId(challengeId) {
  const index = CAMPAIGN.stageIds.indexOf(challengeId);
  if (index <= 0) {
    return null;
  }
  return CAMPAIGN.stageIds[index - 1];
}

export function stageUnlocked(player, challengeId) {
  if (!isCampaignStage(challengeId)) {
    return true;
  }
  const previous = previousStageId(challengeId);
  if (!previous) {
    return true;
  }
  return Boolean(player?.solved?.[previous]);
}

export function campaignProgress(player) {
  const solved = CAMPAIGN.stageIds.filter((id) => player?.solved?.[id]);
  return {
    solvedCount: solved.length,
    totalStages: CAMPAIGN.stageIds.length,
    timelineReady: Boolean(player?.solved?.["campaign-cleanup"]),
    reportReady: Boolean(player?.solved?.["campaign-timeline"]),
    reportFiled: Boolean(player?.report?.filed),
  };
}

export function publicCampaign(player) {
  const progress = campaignProgress(player);
  return {
    id: CAMPAIGN.id,
    title: CAMPAIGN.title,
    company: CAMPAIGN.company,
    summary: CAMPAIGN.summary,
    stages: CAMPAIGN.stageIds.map((id, index) => ({
      id,
      order: index + 1,
      unlocked: stageUnlocked(player, id),
      solved: Boolean(player?.solved?.[id]),
    })),
    timeline: CAMPAIGN.timeline.map((event) => ({
      id: event.id,
      label: progress.timelineReady ? event.label : "Hidden until leftover access is found",
      revealed: progress.timelineReady,
    })),
    reportPoints: CAMPAIGN.reportPoints,
    ...progress,
  };
}

export function checkTimelineOrder(order) {
  const expected = CAMPAIGN.timeline.map((event) => event.id);
  if (!Array.isArray(order) || order.length !== expected.length) {
    return false;
  }
  return expected.every((id, index) => order[index] === id);
}

export function gradeReport(fields) {
  const answers = {};
  for (const check of REPORT_CHECKS) {
    const value = String(fields?.[check.field] ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9 ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    answers[check.field] = value;
    if (value.length < 4 || value.length > 240) {
      return { ok: false, error: "Fill every report field with a short clear answer." };
    }
    if (!check.needles.every((needle) => value.includes(needle))) {
      return { ok: false, error: "The report is missing a key fact from the investigation." };
    }
  }
  return { ok: true, answers };
}

export function applyReport(player, fields) {
  if (!player?.solved?.["campaign-timeline"]) {
    return { ok: false, status: 403, error: "Finish the timeline before filing the report." };
  }
  if (player.report?.filed) {
    return {
      ok: true,
      alreadyFiled: true,
      pointsAwarded: 0,
      message: "Report already filed. No extra points.",
    };
  }
  const graded = gradeReport(fields);
  if (!graded.ok) {
    return { ok: false, status: 400, error: graded.error };
  }
  player.report = {
    filed: true,
    filedAt: new Date().toISOString(),
    points: CAMPAIGN.reportPoints,
  };
  return {
    ok: true,
    alreadyFiled: false,
    pointsAwarded: CAMPAIGN.reportPoints,
    message: "Report accepted.",
  };
}
