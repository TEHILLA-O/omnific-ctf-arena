import crypto from "node:crypto";

const FLAG_HASHES = {
  "source-notes": "c3fbe3e96034b2d487ef0c48159f6c3abe826915ddc065be05b6986bafc29c73",
  "guest-pass": "836b914f88092db133a69193c528c78ec8b680b159ffed339275220f51881bd6",
  "badge-lookup": "97327ed2e3c66f839dd6520d15c94a15081a1555cd5f9ea84760fbe6738f3e78",
  "staff-login": "4f0c77915834a124c67e21db1814bb20affe1c91575668f3b8a03978c7137bfb",
  "parcel-label": "63e0b300dcf12a40132c2d2e9ec8fb1c0255fded6c300a114dbee2285b963621",
  "shift-note": "255be302ec9bda7db270a7c57ba950d1f445a14b4258f9f1ea9e91e284eec6f3",
  "repeating-mask": "2aa069e6e1cf0f6599f92aace2f39e6ce00dc09f48c06b30985e30452c96a5fa",
  "badge-photo": "6999c464d30eeb22d803638d1185a150e5c592163af25cb173e10952d0f394d3",
  "night-log": "9a84b189c6979102649b28c98b7de6e820a95b8add214eee603d2ebbe2d9ebc2",
  "public-directory": "3852bbbfd1c1a7f96067f1ab1bc934f29d3a980201f7d69c8af942aec75e7209",
  "conference-card": "cfb3a34ed8a0fdc208522e9403d270e2846c26672b483e6dd9fa08c4f2a5c155",
};

export function normalizeFlag(value) {
  return String(value ?? "").trim();
}

export function hashFlag(flag) {
  return crypto.createHash("sha256").update(normalizeFlag(flag), "utf8").digest("hex");
}

export function isKnownChallenge(challengeId) {
  return Object.hasOwn(FLAG_HASHES, challengeId);
}

export function verifyFlag(challengeId, submitted) {
  const expected = FLAG_HASHES[challengeId];
  if (!expected) {
    return false;
  }
  const actual = hashFlag(submitted);
  const left = Buffer.from(actual, "hex");
  const right = Buffer.from(expected, "hex");
  if (left.length !== right.length) {
    return false;
  }
  return crypto.timingSafeEqual(left, right);
}

export function listHashedChallengeIds() {
  return Object.keys(FLAG_HASHES);
}
