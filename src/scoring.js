import { getChallenge } from "./challenges.js";
import { isCampaignStage, stageUnlocked } from "./campaign.js";
import { verifyFlag } from "./flags.js";

export function scoreForChallenge(challengeId) {
  const challenge = getChallenge(challengeId);
  return challenge ? challenge.points : 0;
}

export function applySubmission(player, challengeId, flag) {
  const challenge = getChallenge(challengeId);
  if (!challenge) {
    return { ok: false, status: 404, error: "Unknown challenge." };
  }
  if (isCampaignStage(challengeId) && !stageUnlocked(player, challengeId)) {
    return {
      ok: false,
      status: 403,
      error: "Solve the previous campaign stage first.",
    };
  }
  if (player.solved[challengeId]) {
    return {
      ok: true,
      alreadySolved: true,
      correct: true,
      pointsAwarded: 0,
      score: totalScore(player),
      message: "Already solved. No extra points.",
    };
  }
  if (!verifyFlag(challengeId, flag)) {
    return {
      ok: false,
      status: 400,
      correct: false,
      error: "That flag is not correct.",
    };
  }
  const solvedAt = new Date().toISOString();
  player.solved[challengeId] = {
    points: challenge.points,
    solvedAt,
  };
  return {
    ok: true,
    alreadySolved: false,
    correct: true,
    pointsAwarded: challenge.points,
    score: totalScore(player),
    message: "Flag accepted.",
  };
}

export function totalScore(player) {
  const solved = Object.values(player.solved).reduce((sum, record) => sum + record.points, 0);
  return solved + (player.report?.points ?? 0) + (player.drill?.points ?? 0);
}

export function lastSolveAt(player) {
  const times = Object.values(player.solved).map((record) => record.solvedAt);
  if (player.report?.filedAt) {
    times.push(player.report.filedAt);
  }
  if (player.drill?.filedAt) {
    times.push(player.drill.filedAt);
  }
  if (times.length === 0) {
    return player.createdAt;
  }
  return times.sort().at(-1);
}

export function buildLeaderboard(players) {
  return players
    .map((player) => ({
      name: player.name,
      score: totalScore(player),
      solvedCount: Object.keys(player.solved).length,
      lastSolveAt: lastSolveAt(player),
    }))
    .filter((row) => row.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      if (b.solvedCount !== a.solvedCount) {
        return b.solvedCount - a.solvedCount;
      }
      return a.lastSolveAt.localeCompare(b.lastSolveAt);
    })
    .map((row, index) => ({ rank: index + 1, ...row }));
}
