import crypto from "node:crypto";

const FLAG_HASHES = {
  "shop-source": "d1a5f57a6fd0d7905284d57ae444be2401e9138385073fd4293532e095e296d6",
  "till-cookie": "dfe739fa38b3d56214983e5f6186cfcdda5ab59fe0562877e6b23e3551f5bb88",
  "shop-login": "516ff93f78482b19327024b454c6cdf4ed7540fa01c1bff17d9434cb2fa53168",
  "admin-desk": "8673bd82ad57ee6ff51a2af33c7ca991b2b95244a35e32b41c7e333b0238cb46",
  "parcel-label": "938efe71308a6e8be4f9d12efac5fd0763bdd1aa61906b7792902c9dadcb1270",
  "shift-note": "de3b3a1aefd86a6a2898d868923bfd07ad8710903b5623654b075aa6a823260d",
  "repeating-mask": "01fdc87aa40b1b3fb7221a4b9265d685ecde8b198819a1b8893db1d77bb9b9c9",
  "staff-sheet": "316f69d4683e101f3c341faf1499bc28cb49dee597228aa830471a3386805a40",
  "invoice-mail": "8c40cdf7ffa1dff1fa31ad4449d5a93bec780828b3d423a317f5614fce131af2",
  "night-attempts": "c462e7d26a42c5001148f57d2716a5dacd68d28caa7aa99415e9b5c7bb16da44",
  "open-bucket": "0cfa214398cc1999cff62cbe1ecd6a6d1f777b3e50ebd0e704df6eee7a14e3fa",
  "bakery-site": "5c2f287aa8187dc3f787fb7fdc7725827efe0cc350d0398c122d55e105551488",
  "trade-card": "83f9c6682e0794e365489f66ac8db084aabcc193d6ecebbe9c6352aaf6fe40bb",
  "invoice-chain": "76452e839da2566717d49b66e825990955c7cfc7239a3822c695ffede082aa48",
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
