import test from "node:test";
import assert from "node:assert/strict";
import { validatePlayerName } from "../src/players.js";
import { simulateShopLogin, lookupStaff } from "../src/lab-pages.js";

test("player names accept simple display names", () => {
  assert.equal(validatePlayerName("Ada Lovelace").ok, true);
  assert.equal(validatePlayerName("A").ok, false);
  assert.equal(validatePlayerName("bad_name").ok, false);
  assert.equal(validatePlayerName("<script>").ok, false);
  assert.equal(validatePlayerName("admin").ok, false);
});

test("shop login sandbox accepts the weak clerk password", () => {
  const clerk = simulateShopLogin("clerk", "shop");
  assert.equal(clerk.ok, true);

  const short = simulateShopLogin("clerk", "ab");
  assert.equal(short.ok, false);

  const failed = simulateShopLogin("clerk", "wrong");
  assert.equal(failed.ok, false);
});

test("staff lookup returns the requested record without auth checks", () => {
  assert.equal(lookupStaff("12").name, "Clerk");
  assert.equal(lookupStaff("1").note, "OMNIFIC{weak_pass_and_idor}");
  assert.equal(lookupStaff("99").error, "No staff record with that id.");
});
