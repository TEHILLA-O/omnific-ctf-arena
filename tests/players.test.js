import test from "node:test";
import assert from "node:assert/strict";
import { validatePlayerName } from "../src/players.js";
import { simulateStaffLogin, lookupBadge } from "../src/lab-pages.js";

test("player names accept simple display names", () => {
  assert.equal(validatePlayerName("Ada Lovelace").ok, true);
  assert.equal(validatePlayerName("A").ok, false);
  assert.equal(validatePlayerName("bad_name").ok, false);
  assert.equal(validatePlayerName("<script>").ok, false);
});

test("staff login sandbox accepts trainee credentials and the training injection", () => {
  const trainee = simulateStaffLogin("trainee", "range");
  assert.equal(trainee.ok, true);
  assert.equal(trainee.flag, undefined);

  const injected = simulateStaffLogin("' OR '1'='1", "x");
  assert.equal(injected.ok, true);
  assert.equal(injected.flag, "OMNIFIC{quote_breaks_query}");

  const failed = simulateStaffLogin("admin", "wrong");
  assert.equal(failed.ok, false);
});

test("badge lookup returns the requested record without auth checks", () => {
  assert.equal(lookupBadge("1042").name, "Trainee");
  assert.equal(lookupBadge("1001").note, "OMNIFIC{other_badge_record}");
  assert.equal(lookupBadge("9999").error, "No badge with that id.");
});
