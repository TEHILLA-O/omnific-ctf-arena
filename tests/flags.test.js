import test from "node:test";
import assert from "node:assert/strict";
import { hashFlag, isKnownChallenge, listHashedChallengeIds, verifyFlag } from "../src/flags.js";
import { CHALLENGES } from "../src/challenges.js";

test("every challenge has a stored flag hash", () => {
  const hashed = new Set(listHashedChallengeIds());
  for (const challenge of CHALLENGES) {
    assert.equal(hashed.has(challenge.id), true);
    assert.equal(isKnownChallenge(challenge.id), true);
  }
});

test("verifyFlag accepts the matching flag and rejects others", () => {
  assert.equal(verifyFlag("source-notes", "OMNIFIC{view_the_source}"), true);
  assert.equal(verifyFlag("source-notes", "  OMNIFIC{view_the_source}  "), true);
  assert.equal(verifyFlag("source-notes", "OMNIFIC{wrong}"), false);
  assert.equal(verifyFlag("missing", "OMNIFIC{view_the_source}"), false);
});

test("hashFlag is stable", () => {
  assert.equal(hashFlag("OMNIFIC{view_the_source}"), hashFlag("OMNIFIC{view_the_source}"));
  assert.notEqual(hashFlag("OMNIFIC{view_the_source}"), hashFlag("OMNIFIC{other}"));
});
