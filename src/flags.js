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
  "cloud-policy": "420420fc0e345964db8224b725c8dcdf1506e5e9348cced572963c23d66c4c3d",
  "cloud-keyfile": "f9ba5feec399d7996901638b9d846e996e6ff9890aff719bdf18747bccb0b123",
  "mail-share": "111708e6b29e8675845e66cc1b41f0acc5bed4f15485e404c7f340c8b4dd8a64",
  "drive-share": "af1610550b1a73e577f6bcfa9e08192c673e3c7d94ee56ada645a0ff0cf8c0af",
  "password-spray": "48f6cf9b4fea2932cb221b21023e0baf832f197cc4488fcac6c1620cbdfc57bc",
  "mfa-push": "0e4393f53f68ba91fce68fc9863417d74f8b8de4779271b83aeaf05cfdcb2117",
  "log-hunt": "7d410a8de8e52253bcda69a87da3727a0ad427b7e31555b1f6245d2a80aca87e",
  "sample-triage": "9c01bcf5631f4486b9ef41689c69ed072f550ae8a060b2943bbdda1442c76c02",
  "pocket-app": "6753280e0732964d09ebfa3fe331e06f7c42c46318f8380733e9f4ef6db41527",
  "help-bot": "9451ff0879d88c968f63f7b80aa96b907d22d4d207e4cbcc79425b177f2a0fe9",
  "campaign-mail": "3c257f96d6543c079df5c4090c37b2ab6a15e6601c9c1f95fbc5450547692679",
  "campaign-login": "b3cdb09d4e2c3698e38a9d4e7dc476869915cc3292433081e3f8547ae6870b86",
  "campaign-mailbox": "ea10608cdceeef71ac7b0a6bf56afd45823ac5c83193de6a8c400ae829bb1926",
  "campaign-invoice": "5cf877492cd9b2052a3a2d956e960bd03989077cafc0fc0c28df9d07a5bde8c7",
  "campaign-export": "029ac669e48e8428d8dc0bd17e515bc4ec08f9fb2aebe9bb8000874b51dd3001",
  "campaign-cleanup": "8d529b83ef07e32f9ecefe47401edfe6a103cdd7d7a08fd41188e1068ce70ae5",
  "campaign-timeline": "6daf66c327c87aecd3a6cf3bf13e528f86b4cfdaccb7172d26f5892a81e3a0aa",
  "ce-firewall": "6088d90f78ef04ceea6a6c7480ffee3f31be2db0f321b472c65662af98f3a635",
  "ce-config": "a334b49a5c5c0865c949760f4b3247a7b04cd617935bb0c43671661d7a6490b8",
  "ce-access": "77dab757cb1f27f7a716f1316ea160c34544cc92e8b0de5e5fa5562cca1164c6",
  "ce-malware": "d139bcebc352d9608bc8a02e87d68d44f4577b4ecd5d69198f2b295d8d612766",
  "ce-updates": "7d16545e92676f90c4d04633465ee68318b16dc4f0c3d4e313eda1e7573c003e",
  "gdpr-contain": "0b1783621c8355057418746cd7a78c309d45e9d9c54993bdf9c49a6570112e7b",
  "gdpr-risk": "6ca010794ffac6fe21435e5761af57899025a6c604b17b334a9ab4a80af63fd5",
  "gdpr-record": "4392b76ebaac42b6d48e86a5448e99ff4b9f2d924921e4731aa8ae3a19b8522e",
  "gdpr-notify": "80ba389983333f6da0157dc8dd1e86d0c61fc927b65b21a6700e8399d2b8f207",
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
