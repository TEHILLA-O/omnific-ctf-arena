import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { createStore } from "../src/store.js";

async function withServer(run) {
  const { app } = createApp({ store: createStore() });
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;
  try {
    await run(base);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  }
}

function cookieHeader(response) {
  const raw = response.headers.getSetCookie?.() ?? [];
  return raw.map((item) => item.split(";")[0]).join("; ");
}

test("health and public challenge list do not leak flags", async () => {
  await withServer(async (base) => {
    const health = await fetch(`${base}/api/health`);
    assert.equal(health.status, 200);

    const list = await fetch(`${base}/api/challenges`);
    const body = await list.json();
    assert.equal(body.challenges.length, 11);
    const serialized = JSON.stringify(body);
    assert.equal(serialized.includes("OMNIFIC{"), false);
    assert.equal(serialized.includes("view_the_source"), false);
  });
});

test("player can join, submit a flag, and appear on the leaderboard", async () => {
  await withServer(async (base) => {
    const join = await fetch(`${base}/api/players`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Range One" }),
    });
    assert.equal(join.status, 201);
    const cookie = cookieHeader(join);

    const denied = await fetch(`${base}/api/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ challengeId: "parcel-label", flag: "OMNIFIC{base64_is_encoding}" }),
    });
    assert.equal(denied.status, 401);

    const submit = await fetch(`${base}/api/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ challengeId: "parcel-label", flag: "OMNIFIC{base64_is_encoding}" }),
    });
    const result = await submit.json();
    assert.equal(submit.status, 200);
    assert.equal(result.pointsAwarded, 100);

    const board = await fetch(`${base}/api/leaderboard`);
    const boardBody = await board.json();
    assert.equal(boardBody.leaderboard[0].name, "Range One");
    assert.equal(boardBody.leaderboard[0].score, 100);
  });
});

test("lab routes stay sandboxed and serve challenge material", async () => {
  await withServer(async (base) => {
    const source = await fetch(`${base}/lab/source-notes`);
    const html = await source.text();
    assert.equal(source.status, 200);
    assert.match(html, /OMNIFIC\{view_the_source\}/);

    const guest = await fetch(`${base}/lab/guest-pass`);
    assert.match(await guest.text(), /guest/i);

    const admin = await fetch(`${base}/lab/guest-pass`, {
      headers: { Cookie: "arena_role=admin" },
    });
    assert.match(await admin.text(), /OMNIFIC\{cookie_role_admin\}/);

    const badge = await fetch(`${base}/lab/badge-lookup/record?id=1001`);
    const badgeBody = await badge.json();
    assert.equal(badgeBody.note, "OMNIFIC{other_badge_record}");

    const robots = await fetch(`${base}/lab/public-directory/robots.txt`);
    assert.match(await robots.text(), /internal-brief/);

    const photo = await fetch(`${base}/lab/badge-photo/badge.png`);
    const bytes = Buffer.from(await photo.arrayBuffer());
    assert.equal(photo.status, 200);
    assert.equal(bytes.includes(Buffer.from("OMNIFIC{bytes_after_iend}")), true);

    const log = await fetch(`${base}/lab/night-log/access.log`);
    assert.match(await log.text(), /OMNIFIC\{odd_request_in_log\}/);
  });
});
