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
  assert.equal(verifyFlag("shop-source", "OMNIFIC{bakery_page_comment}"), true);
  assert.equal(verifyFlag("shop-source", "  OMNIFIC{bakery_page_comment}  "), true);
  assert.equal(verifyFlag("shop-source", "OMNIFIC{wrong}"), false);
  assert.equal(verifyFlag("missing", "OMNIFIC{bakery_page_comment}"), false);
});

test("hashFlag is stable", () => {
  assert.equal(hashFlag("OMNIFIC{bakery_page_comment}"), hashFlag("OMNIFIC{bakery_page_comment}"));
  assert.notEqual(hashFlag("OMNIFIC{bakery_page_comment}"), hashFlag("OMNIFIC{other}"));
});
