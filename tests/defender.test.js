import test from "node:test";
import assert from "node:assert/strict";
import { advanceDrill, applyDrill, hoursLeft, startDrill } from "../src/defender.js";
import { totalScore } from "../src/scoring.js";

const answers = {
  contain: "Close the public folder to contain the leak",
  risk: "Customers are at risk from the leaked list",
  ico: "Report to the ICO within 72 hours",
  people: "Tell affected customers what happened",
  record: "Write the breach record",
};

test("drill clock starts at 72 hours and can move forward", () => {
  const player = { drill: null, solved: {} };
  const started = startDrill(player);
  assert.equal(started.ok, true);
  assert.equal(hoursLeft(player), 72);
  const moved = advanceDrill(player, 8);
  assert.equal(moved.ok, true);
  assert.equal(hoursLeft(player), 64);
});

test("on time drill awards points once", () => {
  const player = { drill: null, solved: {} };
  startDrill(player);
  const filed = applyDrill(player, answers);
  assert.equal(filed.ok, true);
  assert.equal(filed.pointsAwarded, 400);
  assert.equal(totalScore(player), 400);
  const again = applyDrill(player, answers);
  assert.equal(again.alreadyFiled, true);
  assert.equal(again.pointsAwarded, 0);
});

test("late drill files with no points", () => {
  const player = { drill: null, solved: {} };
  startDrill(player);
  advanceDrill(player, 24);
  advanceDrill(player, 24);
  advanceDrill(player, 24);
  assert.equal(hoursLeft(player), 0);
  const filed = applyDrill(player, answers);
  assert.equal(filed.ok, true);
  assert.equal(filed.late, true);
  assert.equal(filed.pointsAwarded, 0);
  assert.equal(totalScore(player), 0);
});
