import test from "node:test";
import assert from "node:assert/strict";
import { applySubmission, buildLeaderboard, totalScore } from "../src/scoring.js";

function player(name) {
  return {
    name,
    createdAt: "2026-03-12T00:00:00.000Z",
    solved: {},
  };
}

test("correct first submission awards points once", () => {
  const current = player("Ada");
  const first = applySubmission(current, "parcel-label", "OMNIFIC{courier_label_decode}");
  assert.equal(first.ok, true);
  assert.equal(first.pointsAwarded, 100);
  assert.equal(totalScore(current), 100);

  const second = applySubmission(current, "parcel-label", "OMNIFIC{courier_label_decode}");
  assert.equal(second.alreadySolved, true);
  assert.equal(second.pointsAwarded, 0);
  assert.equal(totalScore(current), 100);
});

test("wrong flag does not change score", () => {
  const current = player("Ada");
  const result = applySubmission(current, "parcel-label", "OMNIFIC{nope}");
  assert.equal(result.ok, false);
  assert.equal(totalScore(current), 0);
});

test("leaderboard ranks by score then earlier last solve", () => {
  const ada = player("Ada");
  const bea = player("Bea");
  applySubmission(ada, "parcel-label", "OMNIFIC{courier_label_decode}");
  applySubmission(bea, "parcel-label", "OMNIFIC{courier_label_decode}");
  applySubmission(bea, "shift-note", "OMNIFIC{supplier_shift_note}");
  const board = buildLeaderboard([ada, bea]);
  assert.equal(board[0].name, "Bea");
  assert.equal(board[0].rank, 1);
  assert.equal(board[1].name, "Ada");
});
