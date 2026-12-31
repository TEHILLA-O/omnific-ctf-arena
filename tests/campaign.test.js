import test from "node:test";
import assert from "node:assert/strict";
import { applyReport, checkTimelineOrder, gradeReport, stageUnlocked } from "../src/campaign.js";
import { applySubmission, totalScore } from "../src/scoring.js";

test("campaign stages unlock in order", () => {
  const player = { solved: {} };
  assert.equal(stageUnlocked(player, "campaign-mail"), true);
  assert.equal(stageUnlocked(player, "campaign-login"), false);
  player.solved["campaign-mail"] = { points: 150, solvedAt: "2026-04-02T09:00:00.000Z" };
  assert.equal(stageUnlocked(player, "campaign-login"), true);
});

test("timeline order must match the breach story", () => {
  assert.equal(checkTimelineOrder(["mail", "login", "mailbox", "invoice", "export", "cleanup"]), true);
  assert.equal(checkTimelineOrder(["login", "mail", "mailbox", "invoice", "export", "cleanup"]), false);
});

test("end report needs the timeline and key facts", () => {
  const player = { solved: {} };
  const blocked = applyReport(player, {
    company: "Harbour Lane Cycles",
    entry: "A phishing email started it",
    access: "A lookalike page took the password",
    data: "Customer orders were exported",
    cleanup: "Remove the mail rule, reset the password, and close leftover access",
  });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.status, 403);

  player.solved["campaign-timeline"] = { points: 250, solvedAt: "2026-04-02T18:00:00.000Z" };
  const weak = gradeReport({
    company: "Harbour Lane Cycles",
    entry: "Something happened",
    access: "A lookalike page took the password",
    data: "Customer orders were exported",
    cleanup: "Remove the mail rule, reset the password, and close leftover access",
  });
  assert.equal(weak.ok, false);

  const filed = applyReport(player, {
    company: "Harbour Lane Cycles",
    entry: "A phishing email started it",
    access: "A lookalike page took the password",
    data: "Customer orders were exported",
    cleanup: "Remove the mail rule, reset the password, and close leftover access",
  });
  assert.equal(filed.ok, true);
  assert.equal(filed.pointsAwarded, 300);
  assert.equal(totalScore(player), 550);
});

test("locked campaign submit does not award points", () => {
  const player = { solved: {} };
  const result = applySubmission(player, "campaign-login", "OMNIFIC{lookalike_cycle_login}");
  assert.equal(result.ok, false);
  assert.equal(result.status, 403);
  assert.equal(totalScore(player), 0);
});
